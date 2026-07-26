import React, { useCallback, useEffect, useRef, useState } from 'react'
import { CodeEditor } from './components/CodeEditor'
import { ConsolePanel } from './components/ConsolePanel'
import { NotebookSidebar } from './components/NotebookSidebar'
import { Toolbar } from './components/Toolbar'
import { LESSONS } from './examples'
import { checkBackend, executeGdscript } from './services/api'
import {
  createUserScript,
  loadUserScripts,
  nextAvailableName,
  normalizeScriptName,
  saveUserScripts
} from './services/scriptStorage'
import type {
  ActiveDocument,
  ConsoleEntry,
  ExampleScript,
  UserScript
} from './shared/contracts'

const INITIAL_EXAMPLE = LESSONS[0]
const INITIAL_DOCUMENT: ActiveDocument = {
  kind: 'example',
  id: INITIAL_EXAMPLE.id
}

export function App(): JSX.Element {
  const [scripts, setScripts] = useState<UserScript[]>(loadUserScripts)
  const [activeDocument, setActiveDocument] = useState<ActiveDocument>(INITIAL_DOCUMENT)
  const [code, setCode] = useState(INITIAL_EXAMPLE.code)
  const [dirty, setDirty] = useState(false)
  const [entries, setEntries] = useState<ConsoleEntry[]>([])
  const [running, setRunning] = useState(false)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)

  const abortControllerRef = useRef<AbortController | null>(null)
  const activeDocumentRef = useRef(activeDocument)
  const scriptsRef = useRef(scripts)
  const codeRef = useRef(code)
  const dirtyRef = useRef(dirty)
  const runningRef = useRef(running)

  activeDocumentRef.current = activeDocument
  scriptsRef.current = scripts
  codeRef.current = code
  dirtyRef.current = dirty
  runningRef.current = running

  const activeExample = activeDocument.kind === 'example'
    ? LESSONS.find((example) => example.id === activeDocument.id) ?? INITIAL_EXAMPLE
    : null
  const activeScript = activeDocument.kind === 'script'
    ? scripts.find((script) => script.id === activeDocument.id) ?? null
    : null
  const documentName = activeScript?.name ?? `${activeExample?.title ?? 'ejemplo'}.gd`
  const documentDescription = activeExample?.title ?? 'Mi archivo'
  const documentPath = activeDocument.kind === 'script'
    ? `user-scripts/${activeDocument.id}/${documentName}`
    : `examples/${activeDocument.id}.gd`

  const append = useCallback((kind: ConsoleEntry['kind'], text: string) => {
    if (!text) return
    setEntries((current) => [
      ...current,
      {
        kind,
        text,
        timestamp: new Date().toISOString()
      }
    ])
  }, [])

  const persistScripts = useCallback(
    (nextScripts: UserScript[]): boolean => {
      try {
        saveUserScripts(nextScripts)
        scriptsRef.current = nextScripts
        setScripts(nextScripts)
        return true
      } catch (error) {
        append(
          'stderr',
          `No se pudo guardar en el navegador: ${error instanceof Error ? error.message : String(error)}`
        )
        return false
      }
    },
    [append]
  )

  useEffect(() => {
    const controller = new AbortController()
    let disposed = false

    const refresh = async (): Promise<void> => {
      const online = await checkBackend(controller.signal)
      if (!disposed) {
        setApiOnline(online)
      }
    }

    void refresh()
    const interval = window.setInterval(refresh, 5_000)
    return () => {
      disposed = true
      controller.abort()
      window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent): void => {
      if (dirtyRef.current) {
        event.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [])

  const run = useCallback(async () => {
    if (runningRef.current || codeRef.current.trim().length === 0) {
      return
    }

    const controller = new AbortController()
    abortControllerRef.current = controller
    setRunning(true)
    setEntries([])
    append('command', 'godot --headless --script <archivo-temporal>.gd')

    try {
      const result = await executeGdscript(codeRef.current, controller.signal)
      setApiOnline(true)

      if (result.wrapped) {
        append('system', 'El fragmento fue adaptado automáticamente a un script SceneTree.')
      }
      if (result.stdout) {
        append('stdout', cleanGodotBanner(result.stdout))
      }
      if (result.stderr) {
        append('stderr', result.stderr.trimEnd())
      }

      const status = result.ok ? 'Finalizó correctamente' : 'Finalizó con errores'
      append(
        'system',
        `${status} · código ${result.exitCode ?? 'n/a'} · ${result.durationMs} ms`
      )
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        append('system', 'Ejecución cancelada.')
      } else {
        setApiOnline(false)
        append('stderr', error instanceof Error ? error.message : String(error))
      }
    } finally {
      abortControllerRef.current = null
      setRunning(false)
    }
  }, [append])

  const stop = useCallback(() => {
    abortControllerRef.current?.abort()
  }, [])

  const saveCurrentDocument = useCallback(() => {
    const currentDocument = activeDocumentRef.current
    const currentCode = codeRef.current

    if (currentDocument.kind === 'example') {
      const example = LESSONS.find((item) => item.id === currentDocument.id) ?? INITIAL_EXAMPLE
      const name = nextAvailableName(scriptsRef.current, `${example.title}.gd`)
      const script = createUserScript(name, currentCode)
      const nextScripts = [script, ...scriptsRef.current]
      if (persistScripts(nextScripts)) {
        setActiveDocument({ kind: 'script', id: script.id })
        setDirty(false)
        append('system', `Copia guardada como ${script.name}.`)
      }
      return
    }

    const timestamp = new Date().toISOString()
    const nextScripts = scriptsRef.current.map((script) =>
      script.id === currentDocument.id
        ? { ...script, code: currentCode, updatedAt: timestamp }
        : script
    )
    if (persistScripts(nextScripts)) {
      setDirty(false)
      const savedScript = nextScripts.find((script) => script.id === currentDocument.id)
      append('system', `Guardado: ${savedScript?.name ?? 'script.gd'}.`)
    }
  }, [append, persistScripts])

  const createNewDocument = useCallback(() => {
    if (!confirmDiscardChanges(dirtyRef.current)) {
      return
    }

    abortControllerRef.current?.abort()
    const name = nextAvailableName(scriptsRef.current)
    const script = createUserScript(name)
    const nextScripts = [script, ...scriptsRef.current]
    if (persistScripts(nextScripts)) {
      setActiveDocument({ kind: 'script', id: script.id })
      setCode(script.code)
      setDirty(false)
      setEntries([])
    }
  }, [persistScripts])

  const selectExample = useCallback((example: ExampleScript) => {
    if (
      activeDocumentRef.current.kind === 'example' &&
      activeDocumentRef.current.id === example.id
    ) {
      return
    }
    if (!confirmDiscardChanges(dirtyRef.current)) {
      return
    }

    abortControllerRef.current?.abort()
    setActiveDocument({ kind: 'example', id: example.id })
    setCode(example.code)
    setDirty(false)
    setEntries([])
  }, [])

  const selectScript = useCallback((script: UserScript) => {
    if (
      activeDocumentRef.current.kind === 'script' &&
      activeDocumentRef.current.id === script.id
    ) {
      return
    }
    if (!confirmDiscardChanges(dirtyRef.current)) {
      return
    }

    abortControllerRef.current?.abort()
    setActiveDocument({ kind: 'script', id: script.id })
    setCode(script.code)
    setDirty(false)
    setEntries([])
  }, [])

  const renameScript = useCallback(
    (script: UserScript) => {
      const requestedName = window.prompt('Nuevo nombre del archivo:', script.name)
      if (requestedName === null) {
        return
      }

      const nextName = normalizeScriptName(requestedName)
      const duplicated = scriptsRef.current.some(
        (candidate) =>
          candidate.id !== script.id &&
          candidate.name.toLowerCase() === nextName.toLowerCase()
      )
      if (duplicated) {
        window.alert(`Ya existe un archivo llamado ${nextName}.`)
        return
      }

      const nextScripts = scriptsRef.current.map((candidate) =>
        candidate.id === script.id
          ? { ...candidate, name: nextName, updatedAt: new Date().toISOString() }
          : candidate
      )
      if (persistScripts(nextScripts)) {
        append('system', `Archivo renombrado a ${nextName}.`)
      }
    },
    [append, persistScripts]
  )

  const deleteScript = useCallback(
    (script: UserScript) => {
      const isActive =
        activeDocumentRef.current.kind === 'script' &&
        activeDocumentRef.current.id === script.id
      const warning = isActive && dirtyRef.current
        ? `Se perderán los cambios sin guardar y se borrará ${script.name}. ¿Continuar?`
        : `¿Borrar ${script.name}? Esta acción no se puede deshacer.`
      if (!window.confirm(warning)) {
        return
      }

      const nextScripts = scriptsRef.current.filter((candidate) => candidate.id !== script.id)
      if (!persistScripts(nextScripts)) {
        return
      }

      if (isActive) {
        abortControllerRef.current?.abort()
        setActiveDocument(INITIAL_DOCUMENT)
        setCode(INITIAL_EXAMPLE.code)
        setDirty(false)
        setEntries([])
      }
    },
    [persistScripts]
  )

  const revertDocument = useCallback(() => {
    if (!dirtyRef.current) {
      return
    }
    if (!window.confirm('¿Descartar los cambios del editor?')) {
      return
    }

    const currentDocument = activeDocumentRef.current
    if (currentDocument.kind === 'example') {
      const example = LESSONS.find((item) => item.id === currentDocument.id) ?? INITIAL_EXAMPLE
      setCode(example.code)
    } else {
      const script = scriptsRef.current.find((item) => item.id === currentDocument.id)
      setCode(script?.code ?? '')
    }
    setDirty(false)
  }, [])

  const baselineCode = activeScript?.code ?? activeExample?.code ?? ''

  return (
    <main className="app-shell">
      <Toolbar
        running={running}
        apiOnline={apiOnline}
        activeDocumentKind={activeDocument.kind}
        dirty={dirty}
        onRun={() => void run()}
        onStop={stop}
        onSave={saveCurrentDocument}
        onReset={revertDocument}
      />

      <div className="workspace">
        <NotebookSidebar
          examples={LESSONS}
          scripts={scripts}
          activeDocument={activeDocument}
          onNew={createNewDocument}
          onSelectExample={selectExample}
          onSelectScript={selectScript}
          onRenameScript={renameScript}
          onDeleteScript={deleteScript}
        />

        <section className="practice-area">
          <div className="editor-card">
            <div className="editor-heading">
              <div>
                <span className="editor-file-dot" />
                <strong>{documentName}</strong>
                <span>— {documentDescription}</span>
                {dirty ? <span className="unsaved-badge">sin guardar</span> : null}
              </div>
              <div className="editor-meta">
                <span>GDScript 2.0</span>
                <span>Tab: 4</span>
                <span>UTF-8</span>
              </div>
            </div>
            <div className="editor-host">
              <CodeEditor
                documentPath={documentPath}
                value={code}
                onChange={(nextCode) => {
                  setCode(nextCode)
                  setDirty(nextCode !== baselineCode)
                }}
                onRun={() => void run()}
                onSave={saveCurrentDocument}
              />
            </div>
          </div>

          <ConsolePanel entries={entries} onClear={() => setEntries([])} />
        </section>
      </div>
    </main>
  )
}

function confirmDiscardChanges(hasUnsavedChanges: boolean): boolean {
  return (
    !hasUnsavedChanges ||
    window.confirm('Hay cambios sin guardar. ¿Descartarlos y cambiar de archivo?')
  )
}

function cleanGodotBanner(output: string): string {
  return output
    .split(/\r?\n/)
    .filter((line) => !/^Godot Engine v/i.test(line))
    .join('\n')
    .trimEnd()
}

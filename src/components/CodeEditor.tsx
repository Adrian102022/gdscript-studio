import Editor from '@monaco-editor/react'
import type { OnMount } from '@monaco-editor/react'
import React, { useRef } from 'react'
import type * as MonacoTypes from 'monaco-editor'
import { configureGdscript } from '../language/gdscriptLanguage'

type CodeEditorProps = {
  documentPath: string
  value: string
  onChange: (value: string) => void
  onRun: () => void
  onSave: () => void
}

export function CodeEditor({
  documentPath,
  value,
  onChange,
  onRun,
  onSave
}: CodeEditorProps): JSX.Element {
  const onRunRef = useRef(onRun)
  const onSaveRef = useRef(onSave)
  onRunRef.current = onRun
  onSaveRef.current = onSave

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current()
    })
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      onSaveRef.current()
    })
    editor.focus()
  }

  return (
    <Editor
      height="100%"
      path={documentPath}
      language="gdscript"
      value={value}
      beforeMount={configureGdscript}
      onMount={handleMount}
      onChange={(nextValue) => onChange(nextValue ?? '')}
      theme="gdscript-studio-dark"
      loading={<div className="editor-loading">Cargando editor…</div>}
      options={{
        automaticLayout: true,
        detectIndentation: false,
        insertSpaces: false,
        tabSize: 4,
        fontFamily: "'Cascadia Code', 'JetBrains Mono', Consolas, monospace",
        fontLigatures: true,
        fontSize: 14,
        lineHeight: 23,
        minimap: { enabled: false },
        padding: { top: 16, bottom: 16 },
        renderWhitespace: 'selection',
        smoothScrolling: true,
        cursorSmoothCaretAnimation: 'on',
        bracketPairColorization: { enabled: true },
        guides: {
          bracketPairs: true,
          indentation: true
        },
        quickSuggestions: {
          comments: false,
          strings: true,
          other: true
        },
        suggestOnTriggerCharacters: true,
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        ariaLabel: 'Editor de práctica GDScript'
      }}
    />
  )
}

export type EditorInstance = MonacoTypes.editor.IStandaloneCodeEditor

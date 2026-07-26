import React, { useEffect, useRef } from 'react'
import type { ConsoleEntry } from '../shared/contracts'

type ConsolePanelProps = {
  entries: ConsoleEntry[]
  onClear: () => void
}

export function ConsolePanel({ entries, onClear }: ConsolePanelProps): JSX.Element {
  const outputRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const output = outputRef.current
    if (output) {
      output.scrollTop = output.scrollHeight
    }
  }, [entries])

  return (
    <section className="console-panel" aria-label="Consola de ejecución">
      <div className="console-toolbar">
        <div className="console-title">
          <span className="terminal-symbol">&gt;_</span>
          CONSOLA
          {entries.length > 0 ? <span className="console-count">{entries.length}</span> : null}
        </div>
        <button className="subtle-button" type="button" onClick={onClear}>
          Limpiar
        </button>
      </div>
      <div className="console-output" ref={outputRef} aria-live="polite">
        {entries.length === 0 ? (
          <div className="console-empty">
            Presiona Ejecutar o Ctrl/Cmd + Enter. Los print() y errores aparecerán aquí.
          </div>
        ) : (
          entries.map((entry, index) => (
            <div
              key={`${entry.timestamp}-${index}`}
              className={`console-entry ${entry.kind}`}
            >
              <span className="console-prefix">{prefixFor(entry.kind)}</span>
              <span>{entry.text}</span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

function prefixFor(kind: ConsoleEntry['kind']): string {
  const prefixes: Record<ConsoleEntry['kind'], string> = {
    command: '$',
    stdout: '›',
    stderr: '!',
    system: '·'
  }
  return prefixes[kind]
}

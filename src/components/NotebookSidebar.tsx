import React from 'react'
import type {
  ActiveDocument,
  ExampleScript,
  UserScript
} from '../shared/contracts'

type NotebookSidebarProps = {
  examples: ExampleScript[]
  scripts: UserScript[]
  activeDocument: ActiveDocument
  onNew: () => void
  onSelectExample: (example: ExampleScript) => void
  onSelectScript: (script: UserScript) => void
  onRenameScript: (script: UserScript) => void
  onDeleteScript: (script: UserScript) => void
}

export function NotebookSidebar({
  examples,
  scripts,
  activeDocument,
  onNew,
  onSelectExample,
  onSelectScript,
  onRenameScript,
  onDeleteScript
}: NotebookSidebarProps): JSX.Element {
  return (
    <aside className="lesson-panel">
      <div className="notebook-heading">
        <div>
          <div className="panel-eyebrow">CUADERNOS</div>
          <h2>Scripts</h2>
        </div>
        <button className="new-file-button" type="button" onClick={onNew}>
          + Nuevo
        </button>
      </div>

      <section className="notebook-section">
        <div className="section-label">
          <span>MIS ARCHIVOS</span>
          <span>{scripts.length}</span>
        </div>
        <div className="user-script-list">
          {scripts.length === 0 ? (
            <button className="empty-scripts" type="button" onClick={onNew}>
              <strong>Crea tu primer archivo .gd</strong>
              <span>Se guardará en este navegador.</span>
            </button>
          ) : (
            scripts.map((script) => {
              const active = activeDocument.kind === 'script' &&
                activeDocument.id === script.id
              return (
                <div className={`notebook-row${active ? ' active' : ''}`} key={script.id}>
                  <button
                    className="notebook-file"
                    type="button"
                    onClick={() => onSelectScript(script)}
                    title={script.name}
                  >
                    <span className="gd-file-icon">G</span>
                    <span>{script.name}</span>
                  </button>
                  <div className="notebook-actions">
                    <button
                      type="button"
                      title={`Renombrar ${script.name}`}
                      aria-label={`Renombrar ${script.name}`}
                      onClick={() => onRenameScript(script)}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      title={`Borrar ${script.name}`}
                      aria-label={`Borrar ${script.name}`}
                      onClick={() => onDeleteScript(script)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      <section className="notebook-section examples-section">
        <div className="section-label">
          <span>EJEMPLOS</span>
          <span>{examples.length}</span>
        </div>
        <nav className="lesson-list" aria-label="Ejemplos de GDScript">
          {examples.map((example, index) => (
            <button
              type="button"
              key={example.id}
              className={
                activeDocument.kind === 'example' && activeDocument.id === example.id
                  ? 'active'
                  : ''
              }
              onClick={() => onSelectExample(example)}
            >
              <span className="lesson-number">{String(index + 1).padStart(2, '0')}</span>
              <span>
                <strong>{example.title}</strong>
                <small>{example.description}</small>
              </span>
            </button>
          ))}
        </nav>
      </section>

      <div className="learning-note">
        <strong>Almacenamiento local</strong>
        <span>Tus archivos permanecen en este navegador mediante localStorage.</span>
      </div>
    </aside>
  )
}

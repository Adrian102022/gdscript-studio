import React from 'react'

type ToolbarProps = {
  running: boolean
  apiOnline: boolean | null
  activeDocumentKind: 'example' | 'script'
  dirty: boolean
  onRun: () => void
  onStop: () => void
  onSave: () => void
  onReset: () => void
}

export function Toolbar({
  running,
  apiOnline,
  activeDocumentKind,
  dirty,
  onRun,
  onStop,
  onSave,
  onReset
}: ToolbarProps): JSX.Element {
  return (
    <header className="toolbar">
      <div className="brand">
        <span className="brand-mark">G</span>
        <div>
          <strong>GDScript Studio</strong>
          <span>Playground básico</span>
        </div>
      </div>

      <div className="toolbar-actions">
        <button className="secondary-button" type="button" onClick={onReset}>
          Revertir
        </button>
        <button
          className="save-button"
          type="button"
          disabled={activeDocumentKind === 'script' && !dirty}
          onClick={onSave}
        >
          {activeDocumentKind === 'example' ? 'Guardar copia' : dirty ? '● Guardar' : 'Guardado'}
          <kbd>Ctrl S</kbd>
        </button>
        {running ? (
          <button className="stop-button" type="button" onClick={onStop}>
            ■ Detener
          </button>
        ) : (
          <button className="run-button" type="button" onClick={onRun}>
            ▶ Ejecutar
            <kbd>Ctrl ↵</kbd>
          </button>
        )}
      </div>

      <div
        className={`api-status ${apiOnline === true ? 'online' : apiOnline === false ? 'offline' : ''}`}
        title="Estado del backend local"
      >
        <span className="status-dot" />
        {apiOnline === true ? 'Godot listo' : apiOnline === false ? 'Godot no disponible' : 'Comprobando Godot'}
      </div>
    </header>
  )
}

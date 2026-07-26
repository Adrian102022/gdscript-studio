import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor/editor/editor.api'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import './styles.css'

type MonacoWorkerEnvironment = typeof self & {
  MonacoEnvironment: {
    getWorker: () => Worker
  }
}

;(self as MonacoWorkerEnvironment).MonacoEnvironment = {
  getWorker: () => new EditorWorker()
}

loader.config({ monaco })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

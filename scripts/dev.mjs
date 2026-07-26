import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const node = process.execPath
const processes = [
  spawn(node, [resolve('node_modules/tsx/dist/cli.mjs'), 'watch', 'server/index.ts'], {
    stdio: 'inherit',
    windowsHide: true
  }),
  spawn(node, [resolve('node_modules/vite/bin/vite.js'), '--configLoader', 'runner'], {
    stdio: 'inherit',
    windowsHide: true
  })
]

let shuttingDown = false

function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true

  for (const child of processes) {
    if (!child.killed) {
      child.kill('SIGTERM')
    }
  }

  setTimeout(() => process.exit(exitCode), 100).unref()
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error(error.message)
    shutdown(1)
  })
  child.on('close', (code) => {
    if (!shuttingDown) {
      shutdown(code ?? 1)
    }
  })
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

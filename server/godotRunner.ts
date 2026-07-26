import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { RunCodeResponse } from '../src/shared/contracts'
import { wrapGdscript } from './wrapGdscript'

const EXECUTION_TIMEOUT_MS = 10_000
const MAX_OUTPUT_BYTES = 1024 * 1024
const DEFAULT_WINDOWS_GODOT_PATH = 'D:\\Assets\\godot.exe'

export type RunHandle = {
  result: Promise<RunCodeResponse>
  cancel: () => void
}

export function getGodotCommand(): string {
  const configuredCommand = process.env.GODOT_BIN?.trim()
  if (configuredCommand) {
    return configuredCommand
  }

  return process.platform === 'win32' ? DEFAULT_WINDOWS_GODOT_PATH : 'godot'
}

export function checkGodotAvailable(): Promise<boolean> {
  const command = getGodotCommand()

  return new Promise((resolveAvailability) => {
    const child = spawn(command, ['--version'], {
      windowsHide: true,
      shell: false,
      stdio: 'ignore'
    })
    const timeout = setTimeout(() => {
      child.kill('SIGKILL')
      resolveAvailability(false)
    }, 2_000)

    child.on('error', () => {
      clearTimeout(timeout)
      resolveAvailability(false)
    })
    child.on('close', (code) => {
      clearTimeout(timeout)
      resolveAvailability(code === 0)
    })
  })
}

export async function runGdscript(source: string): Promise<RunHandle> {
  const temporaryDirectory = await mkdtemp(join(tmpdir(), 'gdscript-studio-'))
  const scriptPath = join(temporaryDirectory, 'practice.gd')
  const appDataPath = join(temporaryDirectory, 'appdata')
  const localAppDataPath = join(temporaryDirectory, 'localappdata')
  const wrappedScript = wrapGdscript(source)
  await Promise.all([
    mkdir(appDataPath, { recursive: true }),
    mkdir(localAppDataPath, { recursive: true })
  ])
  await writeFile(scriptPath, wrappedScript.code, 'utf8')

  const command = getGodotCommand()
  const startedAt = performance.now()
  const child = spawn(command, ['--headless', '--script', scriptPath], {
    cwd: temporaryDirectory,
    windowsHide: true,
    shell: false,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      APPDATA: appDataPath,
      LOCALAPPDATA: localAppDataPath
    }
  })

  let stdout = ''
  let stderr = ''
  let timedOut = false
  let cancelled = false
  let finished = false

  const cancel = (): void => {
    if (!finished) {
      cancelled = true
      child.kill('SIGKILL')
    }
  }

  const result = new Promise<RunCodeResponse>((resolveResult) => {
    const timeout = setTimeout(() => {
      timedOut = true
      child.kill('SIGKILL')
    }, EXECUTION_TIMEOUT_MS)

    child.stdout.on('data', (chunk: Buffer) => {
      stdout = appendLimited(stdout, chunk.toString())
    })

    child.stderr.on('data', (chunk: Buffer) => {
      stderr = appendLimited(stderr, chunk.toString())
    })

    child.on('error', (error) => {
      stderr = appendLimited(stderr, `${error.message}\n`)
    })

    child.on('close', (exitCode) => {
      finished = true
      clearTimeout(timeout)
      if (timedOut) {
        stderr = appendLimited(
          stderr,
          `\nLa ejecución superó ${EXECUTION_TIMEOUT_MS / 1000} segundos y fue detenida.\n`
        )
      } else if (cancelled) {
        stderr = appendLimited(stderr, '\nEjecución cancelada.\n')
      }

      resolveResult({
        ok: exitCode === 0 && !timedOut && !cancelled,
        exitCode,
        stdout,
        stderr,
        durationMs: Math.round(performance.now() - startedAt),
        timedOut,
        wrapped: wrappedScript.wrapped,
        wrappedCode: wrappedScript.wrapped ? wrappedScript.code : undefined
      })
    })
  }).finally(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true })
  })

  return { result, cancel }
}

function appendLimited(current: string, addition: string): string {
  if (Buffer.byteLength(current, 'utf8') >= MAX_OUTPUT_BYTES) {
    return current
  }

  const remaining = MAX_OUTPUT_BYTES - Buffer.byteLength(current, 'utf8')
  const buffer = Buffer.from(addition, 'utf8')
  if (buffer.byteLength <= remaining) {
    return current + addition
  }

  return `${current}${buffer.subarray(0, remaining).toString('utf8')}\n[Salida truncada]\n`
}

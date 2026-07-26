export type RunCodeRequest = {
  code: string
}

export type RunCodeResponse = {
  ok: boolean
  exitCode: number | null
  stdout: string
  stderr: string
  durationMs: number
  timedOut: boolean
  wrapped: boolean
  wrappedCode?: string
}

export type ApiError = {
  error: string
}

export type ConsoleEntry = {
  kind: 'command' | 'stdout' | 'stderr' | 'system'
  text: string
  timestamp: string
}

export type ExampleScript = {
  id: string
  title: string
  description: string
  code: string
}

export type UserScript = {
  id: string
  name: string
  code: string
  createdAt: string
  updatedAt: string
}

export type ActiveDocument =
  | { kind: 'example'; id: string }
  | { kind: 'script'; id: string }

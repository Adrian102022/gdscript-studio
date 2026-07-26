import type { ApiError, RunCodeResponse } from '../shared/contracts'

export async function checkBackend(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch('/api/health', { signal })
    const health = await response.json() as {
      ok: boolean
      godotAvailable: boolean
    }
    return response.ok && health.ok && health.godotAvailable
  } catch {
    return false
  }
}

export async function executeGdscript(
  code: string,
  signal?: AbortSignal
): Promise<RunCodeResponse> {
  const response = await fetch('/api/run', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ code }),
    signal
  })

  const payload = await response.json() as RunCodeResponse | ApiError
  if (!response.ok || 'error' in payload) {
    throw new Error('error' in payload ? payload.error : `HTTP ${response.status}`)
  }

  return payload
}

import type { UserScript } from '../shared/contracts'

const STORAGE_KEY = 'gdscript-studio.user-scripts.v1'
const INVALID_WINDOWS_FILENAME_CHARACTERS = /[<>:"/\\|?*\u0000-\u001f]/g

export function loadUserScripts(): UserScript[] {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY)
    if (!rawValue) {
      return []
    }

    const parsedValue: unknown = JSON.parse(rawValue)
    if (!Array.isArray(parsedValue)) {
      return []
    }

    return parsedValue.filter(isUserScript)
  } catch {
    return []
  }
}

export function saveUserScripts(scripts: UserScript[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scripts))
}

export function createUserScript(name: string, code = defaultScriptCode()): UserScript {
  const timestamp = new Date().toISOString()
  return {
    id: createId(),
    name: normalizeScriptName(name),
    code,
    createdAt: timestamp,
    updatedAt: timestamp
  }
}

export function normalizeScriptName(value: string): string {
  const withoutInvalidCharacters = value
    .trim()
    .replace(INVALID_WINDOWS_FILENAME_CHARACTERS, '_')
    .replace(/\.+$/, '')
  const baseName = withoutInvalidCharacters.replace(/\.gd$/i, '') || 'script'
  return `${baseName}.gd`
}

export function nextAvailableName(
  scripts: UserScript[],
  desiredName = 'nuevo_script.gd'
): string {
  const normalizedDesiredName = normalizeScriptName(desiredName)
  const existingNames = new Set(scripts.map((script) => script.name.toLowerCase()))
  if (!existingNames.has(normalizedDesiredName.toLowerCase())) {
    return normalizedDesiredName
  }

  const baseName = normalizedDesiredName.slice(0, -3)
  for (let suffix = 2; suffix < 10_000; suffix += 1) {
    const candidate = `${baseName}_${suffix}.gd`
    if (!existingNames.has(candidate.toLowerCase())) {
      return candidate
    }
  }

  return `${baseName}_${Date.now()}.gd`
}

function defaultScriptCode(): string {
  return `# Mi script de GDScript
var mensaje: String = "Hola desde mi archivo"

print(mensaje)`
}

function createId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function isUserScript(value: unknown): value is UserScript {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<UserScript>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    candidate.name.toLowerCase().endsWith('.gd') &&
    typeof candidate.code === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string'
  )
}

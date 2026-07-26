const CLASS_LEVEL_PREFIXES = [
  'var ',
  'const ',
  'signal ',
  'enum ',
  'class ',
  '@export',
  '@onready',
  '@warning_ignore'
]

export type WrappedScript = {
  code: string
  wrapped: boolean
}

export function wrapGdscript(source: string): WrappedScript {
  const normalized = source.replace(/\r\n?/g, '\n').trim()

  if (/^\s*extends\s+(?:SceneTree|MainLoop)\b/m.test(normalized)) {
    return { code: ensureTrailingNewline(normalized), wrapped: false }
  }

  const lines = normalized.length > 0 ? normalized.split('\n') : []
  const classLevel: string[] = []
  const executable: string[] = []

  for (let index = 0; index < lines.length;) {
    const line = lines[index]
    const trimmed = line.trim()
    const topLevel = line.length === line.trimStart().length

    if (!topLevel) {
      executable.push(line)
      index += 1
      continue
    }

    if (trimmed === '' || trimmed.startsWith('#')) {
      executable.push(line)
      index += 1
      continue
    }

    if (trimmed.startsWith('func ') || isClassLevelDeclaration(trimmed)) {
      const block = [line]
      index += 1
      while (index < lines.length) {
        const next = lines[index]
        if (next.trim() !== '' && next.length === next.trimStart().length) {
          break
        }
        block.push(next)
        index += 1
      }
      classLevel.push(...block)
      continue
    }

    executable.push(line)
    index += 1
  }

  const initBody = executable.some((line) => line.trim().length > 0)
    ? executable.map(indentLine)
    : ['\tpass']

  const sections = [
    'extends SceneTree',
    '',
    ...classLevel,
    ...(classLevel.length > 0 ? [''] : []),
    'func _init() -> void:',
    ...initBody,
    '\tquit()',
    ''
  ]

  return {
    code: sections.join('\n'),
    wrapped: true
  }
}

function isClassLevelDeclaration(line: string): boolean {
  return CLASS_LEVEL_PREFIXES.some((prefix) => line.startsWith(prefix))
}

function indentLine(line: string): string {
  return line.trim().length === 0 ? '' : `\t${line}`
}

function ensureTrailingNewline(value: string): string {
  return value.endsWith('\n') ? value : `${value}\n`
}

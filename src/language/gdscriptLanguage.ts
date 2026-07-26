import type * as Monaco from 'monaco-editor'

type MonacoApi = typeof Monaco

const KEYWORDS = [
  'and',
  'as',
  'assert',
  'await',
  'break',
  'breakpoint',
  'class',
  'class_name',
  'const',
  'continue',
  'elif',
  'else',
  'enum',
  'extends',
  'for',
  'func',
  'if',
  'in',
  'is',
  'match',
  'namespace',
  'not',
  'or',
  'pass',
  'preload',
  'return',
  'self',
  'signal',
  'static',
  'super',
  'trait',
  'var',
  'when',
  'while',
  'yield'
]

const BUILTINS = [
  'bool',
  'float',
  'int',
  'String',
  'StringName',
  'Array',
  'Dictionary',
  'Callable',
  'Signal',
  'Node',
  'Node2D',
  'Node3D',
  'Control',
  'Resource',
  'RefCounted',
  'Vector2',
  'Vector2i',
  'Vector3',
  'Vector3i',
  'Vector4',
  'Color',
  'Rect2',
  'Transform2D',
  'Transform3D',
  'Basis',
  'Quaternion',
  'PackedByteArray',
  'PackedInt32Array',
  'PackedInt64Array',
  'PackedFloat32Array',
  'PackedFloat64Array',
  'PackedStringArray',
  'PackedVector2Array',
  'PackedVector3Array',
  'PackedColorArray'
]

export function configureGdscript(monaco: MonacoApi): void {
  if (!monaco.languages.getLanguages().some((language) => language.id === 'gdscript')) {
    monaco.languages.register({
      id: 'gdscript',
      extensions: ['.gd'],
      aliases: ['GDScript', 'gdscript'],
      mimetypes: ['text/x-gdscript']
    })
  }

  monaco.languages.setLanguageConfiguration('gdscript', {
    comments: {
      lineComment: '#'
    },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')']
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string', 'comment'] },
      { open: "'", close: "'", notIn: ['string', 'comment'] }
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
      { open: "'", close: "'" }
    ],
    indentationRules: {
      increaseIndentPattern: /^.*:\s*(?:#.*)?$/,
      decreaseIndentPattern: /^\s*(?:elif|else)\b.*:\s*(?:#.*)?$/
    },
    onEnterRules: [
      {
        beforeText: /^.*:\s*(?:#.*)?$/,
        action: { indentAction: monaco.languages.IndentAction.Indent }
      }
    ],
    folding: {
      offSide: true,
      markers: {
        start: /^\s*#\s*region\b/,
        end: /^\s*#\s*endregion\b/
      }
    },
    wordPattern: /(-?\d*\.\d\w*)|([^\s`~!@#%^&*()=+[{\]}\\|;:'",.<>/?]+)/
  })

  monaco.languages.setMonarchTokensProvider('gdscript', {
    defaultToken: '',
    tokenPostfix: '.gd',
    keywords: KEYWORDS,
    builtins: BUILTINS,
    operators: [
      '=',
      '>',
      '<',
      '!',
      '~',
      '?',
      ':',
      '==',
      '<=',
      '>=',
      '!=',
      '&&',
      '||',
      '++',
      '--',
      '+',
      '-',
      '*',
      '/',
      '&',
      '|',
      '^',
      '%',
      '<<',
      '>>',
      '**',
      '//',
      '+=',
      '-=',
      '*=',
      '/=',
      '%=',
      '&=',
      '|=',
      '^=',
      '<<=',
      '>>=',
      '**=',
      '//='
    ],
    symbols: /[=><!~?:&|+\-*/^%]+/,
    escapes: /\\(?:[abfnrtv\\"']|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8}|x[0-9A-Fa-f]{2})/,
    tokenizer: {
      root: [
        [/#.*$/, 'comment'],
        [/@[a-zA-Z_]\w*/, 'annotation'],
        [/"""/, { token: 'string.quote', next: '@tripleDouble' }],
        [/'''/, { token: 'string.quote', next: '@tripleSingle' }],
        [/"/, { token: 'string.quote', next: '@doubleString' }],
        [/'/, { token: 'string.quote', next: '@singleString' }],
        [/\$[a-zA-Z_]\w*/, 'variable.predefined'],
        [/\^[a-zA-Z_]\w*/, 'variable.predefined'],
        [/[a-zA-Z_]\w*/, {
          cases: {
            '@keywords': 'keyword',
            '@builtins': 'type',
            'true|false|null': 'constant',
            '@default': 'identifier'
          }
        }],
        [/[A-Z][A-Z0-9_]+\b/, 'constant'],
        [/\b0[xX][0-9a-fA-F_]+\b/, 'number.hex'],
        [/\b0[bB][01_]+\b/, 'number.binary'],
        [/\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?\b/, 'number'],
        [/[{}()[\]]/, '@brackets'],
        [/@symbols/, {
          cases: {
            '@operators': 'operator',
            '@default': ''
          }
        }],
        [/[;,.:]/, 'delimiter']
      ],
      doubleString: [
        [/[^\\"]+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/"/, { token: 'string.quote', next: '@pop' }]
      ],
      singleString: [
        [/[^\\']+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/'/, { token: 'string.quote', next: '@pop' }]
      ],
      tripleDouble: [
        [/[^\\"]+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/"""/, { token: 'string.quote', next: '@pop' }],
        [/"/, 'string']
      ],
      tripleSingle: [
        [/[^\\']+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/'''/, { token: 'string.quote', next: '@pop' }],
        [/'/, 'string']
      ]
    }
  })

  monaco.editor.defineTheme('gdscript-studio-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'annotation.gd', foreground: 'C586C0' },
      { token: 'keyword.gd', foreground: 'FF7085' },
      { token: 'type.gd', foreground: '8ED7E8' },
      { token: 'constant.gd', foreground: 'A5EFAC' },
      { token: 'variable.predefined.gd', foreground: '42FFC2' },
      { token: 'comment.gd', foreground: '6A8297', fontStyle: 'italic' },
      { token: 'string.gd', foreground: 'FFEDA1' },
      { token: 'number.gd', foreground: 'A1FFE0' }
    ],
    colors: {
      'editor.background': '#11151C',
      'editor.foreground': '#D9E1EA',
      'editorLineNumber.foreground': '#4F5E6D',
      'editorLineNumber.activeForeground': '#A8B4C0',
      'editor.selectionBackground': '#264F78AA',
      'editor.inactiveSelectionBackground': '#264F7855',
      'editorIndentGuide.background1': '#29313B',
      'editorIndentGuide.activeBackground1': '#4A5968',
      'editorCursor.foreground': '#69E3C4'
    }
  })
}

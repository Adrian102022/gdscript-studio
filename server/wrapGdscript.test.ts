import assert from 'node:assert/strict'
import test from 'node:test'
import { wrapGdscript } from './wrapGdscript'

test('envuelve sentencias básicas dentro de _init', () => {
  const result = wrapGdscript('var puntos := 3\nprint(puntos)')

  assert.equal(result.wrapped, true)
  assert.match(result.code, /^extends SceneTree/)
  assert.match(result.code, /^var puntos := 3$/m)
  assert.match(result.code, /^\tprint\(puntos\)$/m)
  assert.match(result.code, /^\tquit\(\)$/m)
})

test('mantiene funciones en el nivel de clase', () => {
  const result = wrapGdscript(`func doble(valor: int) -> int:
\treturn valor * 2

print(doble(4))`)

  assert.match(result.code, /^func doble\(valor: int\) -> int:$/m)
  assert.match(result.code, /^\treturn valor \* 2$/m)
  assert.match(result.code, /^\tprint\(doble\(4\)\)$/m)
})

test('respeta un script SceneTree completo', () => {
  const source = `extends SceneTree

func _init() -> void:
\tprint("listo")
\tquit()`
  const result = wrapGdscript(source)

  assert.equal(result.wrapped, false)
  assert.equal(result.code, `${source}\n`)
})

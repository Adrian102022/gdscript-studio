import type { ExampleScript } from './shared/contracts'

export const LESSONS: ExampleScript[] = [
  {
    id: 'fundamentos',
    title: 'Variables y tipos',
    description: 'Strings, enteros y operaciones',
    code: `var jugador: String = "Ari"
var monedas: int = 7
var bonus: int = 3

print("Jugador: ", jugador)
print("Total de monedas: ", monedas + bonus)`
  },
  {
    id: 'condicionales',
    title: 'Condicionales',
    description: 'Decisiones con if y else',
    code: `var energia: int = 42

if energia >= 70:
\tprint("Energía alta")
elif energia >= 30:
\tprint("Energía suficiente")
else:
\tprint("Necesitas descansar")`
  },
  {
    id: 'bucles',
    title: 'Bucles',
    description: 'Repeticiones con for y while',
    code: `print("Cuenta regresiva:")
for numero in range(3, 0, -1):
\tprint(numero)

var pasos: int = 0
while pasos < 3:
\tpasos += 1
\tprint("Paso ", pasos)`
  },
  {
    id: 'funciones',
    title: 'Funciones',
    description: 'Parámetros y valores de retorno',
    code: `func calcular_danio(base: int, multiplicador: float) -> int:
\treturn int(base * multiplicador)

var danio_final: int = calcular_danio(12, 1.5)
print("Daño final: ", danio_final)`
  },
  {
    id: 'completo',
    title: 'Reto combinado',
    description: 'Variables, función, if y for',
    code: `var nombre: String = "Godot"
var puntos: int = 12

func duplicar(valor: int) -> int:
\treturn valor * 2

print("Hola, ", nombre)
if puntos >= 10:
\tprint("Nivel superado")

for vuelta in range(3):
\tprint("Vuelta ", vuelta + 1)

print("Puntaje doble: ", duplicar(puntos))`
  }
]

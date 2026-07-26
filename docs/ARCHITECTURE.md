# Arquitectura web

## Objetivo

Esta versión reduce GDScript Studio a un entorno de aprendizaje local. Monaco
vive en el navegador y el único trabajo nativo es ejecutar el binario de Godot
desde un backend de localhost.

```text
┌───────────────────────────────────────────────┐
│ Navegador                                     │
│ React · Monaco · ejemplos · consola           │
└──────────────────────┬────────────────────────┘
                       │ POST /api/run
                       │ proxy de Vite
┌──────────────────────▼────────────────────────┐
│ Express 127.0.0.1:3001                        │
│ validación · wrapper · timeout · captura      │
└──────────────────────┬────────────────────────┘
                       │ shell: false
┌──────────────────────▼────────────────────────┐
│ godot --headless --script practice.gd         │
│ directorio temporal del sistema               │
└───────────────────────────────────────────────┘
```

## Frontend

`src/App.tsx` mantiene el documento activo, cambios sin guardar, ejecución y
entradas de consola. Los ejemplos son plantillas de sólo lectura; al guardarlos
se crea una copia en “Mis archivos”. `scriptStorage.ts` persiste los scripts
propios como JSON en `localStorage`, mientras `CodeEditor.tsx` configura Monaco
sólo para GDScript. No hay filesystem, LSP ni APIs privilegiadas en el navegador.

Vite sirve la aplicación en `127.0.0.1:5173` y reenvía `/api` a Express. Esto
elimina CORS durante el desarrollo y mantiene una única URL visible.

## Backend

`server/index.ts` expone:

- `GET /api/health`;
- `POST /api/run`.

`godotRunner.ts` crea un directorio con `mkdtemp`, escribe `practice.gd`, lanza
Godot sin shell y limpia con `rm` en `finally`. La respuesta contiene stdout,
stderr, código de salida, duración y si fue necesario adaptar el fragmento.

## Adaptación de fragmentos

Un script de aprendizaje normalmente contiene declaraciones de variables,
funciones y sentencias como `print`, `if` o `for`, pero GDScript no permite todas
esas sentencias directamente en el nivel de clase.

El wrapper aplica una transformación conservadora:

```gdscript
extends SceneTree

var puntos := 3

func doble(valor):
	return valor * 2

func _init() -> void:
	print(doble(puntos))
	quit()
```

Las funciones y declaraciones compatibles permanecen en el nivel de clase. Las
sentencias ejecutables se indentan dentro de `_init()`. No pretende ser un parser
completo; el alcance son ejercicios básicos.

## Límites

- servidor enlazado únicamente a loopback;
- JSON máximo de 128 KiB y código máximo de 100 000 caracteres;
- dos ejecuciones simultáneas;
- timeout de 10 segundos;
- stdout/stderr limitados a 1 MiB;
- comando y argumentos fijos;
- `shell: false`;
- cancelación al desconectar el navegador;
- borrado del temporal al terminar.

Estos límites evitan abusos accidentales, no constituyen un sandbox de código.
Godot y el GDScript ejecutado conservan los permisos del usuario local. No se
debe publicar esta API ni usarla para código no confiable.

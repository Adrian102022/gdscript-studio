# GDScript Studio — Playground web

Aplicación web local para practicar sintaxis básica de GDScript 2.0 con React,
Vite, Monaco Editor y un backend pequeño en Express. No usa Electron, LSP,
escenas ni gestión de proyectos.

## Qué incluye

- Ejemplos editables de variables, condicionales, bucles y funciones.
- Cuadernos propios `.gd` almacenados en `localStorage`, con creación,
  guardado, copia desde ejemplos, renombrado y borrado.
- Resaltado de GDScript, tabs de cuatro espacios visuales, autocierre y pares de
  brackets mediante Monaco.
- Ejecución con el botón **Ejecutar** o `Ctrl/Cmd + Enter`.
- Consola para `print()`, errores de parser/runtime, tiempo y código de salida.
- Conversión automática de fragmentos sencillos a un script `SceneTree`.
- Archivos temporales aislados que se eliminan al finalizar.
- Límite de 10 segundos, 1 MiB de salida, 100 000 caracteres y dos ejecuciones
  concurrentes.

## Requisitos

- Node.js 22 o superior.
- Godot 4.x. En Windows se usa por defecto `D:\Assets\godot.exe`; en otros
  sistemas se busca `godot` en `PATH`.

La ruta predeterminada se puede sobrescribir antes de iniciar:

```powershell
$env:GODOT_BIN = "C:\Tools\Godot\Godot_v4.exe"
```

## Iniciar

En Windows, haz doble clic en:

```text
start.bat
```

El lanzador libera los puertos 5173 y 3001, inicia ambos servidores en segundo
plano, guarda sus salidas en `logs/` y abre el navegador automáticamente.

Alternativamente, desde una terminal:

```bash
npm install
npm run dev
```

El comando levanta simultáneamente:

- Web Vite: `http://127.0.0.1:5173`
- API Express: `http://127.0.0.1:3001`

Vite reenvía `/api/*` al backend, así que el navegador sólo necesita abrir la
URL web.

## Validar y compilar

```bash
npm test
npm run typecheck
npm run build
```

El build web se escribe en `dist/`. Para revisar únicamente el frontend
compilado se puede usar `npm run preview`; la ejecución de código requiere que
el backend siga activo.

## Ejecución

El navegador envía `{ "code": "..." }` a `POST /api/run`. El backend:

1. valida el tamaño y la concurrencia;
2. separa funciones/declaraciones de las sentencias ejecutables;
3. crea un script `extends SceneTree` con `_init()` y `quit()`;
4. ejecuta `godot --headless --script <temporal.gd>`;
5. captura stdout, stderr, código y duración;
6. elimina el directorio temporal.

Un script completo que ya declare `extends SceneTree` o `extends MainLoop` se
respeta sin modificar.

## Estructura

```text
server/
├── index.ts                 API Express
├── godotRunner.ts           proceso y archivos temporales
├── wrapGdscript.ts          adaptación de fragmentos
└── wrapGdscript.test.ts
src/
├── components/
│   ├── CodeEditor.tsx
│   ├── ConsolePanel.tsx
│   ├── NotebookSidebar.tsx
│   └── Toolbar.tsx
├── language/
│   └── gdscriptLanguage.ts
├── services/
│   ├── api.ts
│   └── scriptStorage.ts
├── App.tsx
├── examples.ts
├── main.tsx
└── styles.css
```

Más detalles en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Alcance de seguridad

El backend escucha exclusivamente en `127.0.0.1` y no acepta rutas ni comandos
del navegador. Aun así, GDScript puede acceder a capacidades locales de Godot:
este playground está diseñado para código propio en una máquina de desarrollo,
no para ejecutar código de terceros ni exponerse a una red.

import express from 'express'
import type { ApiError, RunCodeRequest, RunCodeResponse } from '../src/shared/contracts'
import { checkGodotAvailable, getGodotCommand, runGdscript } from './godotRunner'

const HOST = '127.0.0.1'
const PORT = Number(process.env.PORT ?? 3001)
const MAX_CODE_CHARACTERS = 100_000
const MAX_CONCURRENT_RUNS = 2

const app = express()
let activeRuns = 0
let godotAvailabilityCache = {
  checkedAt: 0,
  available: false
}

app.disable('x-powered-by')
app.use(express.json({ limit: '128kb', strict: true }))

app.get('/api/health', async (_request, response) => {
  if (Date.now() - godotAvailabilityCache.checkedAt > 4_000) {
    godotAvailabilityCache = {
      checkedAt: Date.now(),
      available: await checkGodotAvailable()
    }
  }

  response.json({
    ok: true,
    godotCommand: getGodotCommand(),
    godotAvailable: godotAvailabilityCache.available
  })
})

app.post(
  '/api/run',
  async (
    request: express.Request<object, RunCodeResponse | ApiError, RunCodeRequest>,
    response: express.Response<RunCodeResponse | ApiError>
  ) => {
    const code = request.body?.code
    if (typeof code !== 'string' || code.trim().length === 0) {
      response.status(400).json({ error: 'Envía un fragmento de GDScript no vacío.' })
      return
    }
    if (code.length > MAX_CODE_CHARACTERS) {
      response.status(413).json({
        error: `El fragmento supera el límite de ${MAX_CODE_CHARACTERS} caracteres.`
      })
      return
    }
    if (activeRuns >= MAX_CONCURRENT_RUNS) {
      response.status(429).json({
        error: 'Ya hay demasiadas ejecuciones activas. Intenta de nuevo en unos segundos.'
      })
      return
    }

    activeRuns += 1
    try {
      const run = await runGdscript(code)
      let responseFinished = false

      response.on('finish', () => {
        responseFinished = true
      })
      response.on('close', () => {
        if (!responseFinished) {
          run.cancel()
        }
      })

      response.json(await run.result)
    } catch (error) {
      response.status(500).json({
        error: error instanceof Error ? error.message : 'No fue posible ejecutar Godot.'
      })
    } finally {
      activeRuns -= 1
    }
  }
)

app.use(
  (
    error: Error & { type?: string },
    _request: express.Request,
    response: express.Response<ApiError>,
    _next: express.NextFunction
  ) => {
    const status = error.type === 'entity.too.large' ? 413 : 400
    response.status(status).json({ error: error.message })
  }
)

app.listen(PORT, HOST, () => {
  console.log(`GDScript Studio API: http://${HOST}:${PORT}`)
  console.log(`Godot: ${getGodotCommand()}`)
})

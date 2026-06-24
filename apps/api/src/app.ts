import Fastify from 'fastify'
import rateLimit from '@fastify/rate-limit'
import { z } from 'zod'

const PalaceSchema = z.object({
  name: z.string().max(20),
  direction: z.string().max(10),
  door: z.string().max(10),
  star: z.string().max(10),
  god: z.string().max(10)
}).strip()

const ReadingSchema = z.object({
  question: z.string().trim().min(1).max(100),
  chart: z.object({
    timeText: z.string().max(40),
    solarTerm: z.string().max(10),
    yuan: z.string().max(10),
    dun: z.string().max(10),
    juNumber: z.number().int().min(1).max(9),
    dayGanzhi: z.string().max(10),
    hourGanzhi: z.string().max(10),
    keyPalace: PalaceSchema,
    valueSymbol: z.object({ palace: z.string(), star: z.string(), god: z.string() }).strip(),
    valueEnvoy: z.object({ palace: z.string(), door: z.string() }).strip()
  }).strip(),
  basicReading: z.object({
    summary: z.string().max(1000),
    suitable: z.string().max(500),
    avoid: z.string().max(500),
    advice: z.string().max(500)
  }).strip()
}).strip()

export type ReadingRequest = z.infer<typeof ReadingSchema>

export function buildApp(deps: { generateReading: (input: ReadingRequest) => Promise<string> }) {
  const app = Fastify({ logger: false, bodyLimit: 64 * 1024 })
  app.register(rateLimit, { max: 10, timeWindow: '1 minute' })

  app.get('/api/health', async () => ({ ok: true }))
  app.post('/api/readings', async (request, reply) => {
    const parsed = ReadingSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: 'INVALID_REQUEST', message: '所问内容或盘面数据无效' } })
    }
    try {
      const reading = await deps.generateReading(parsed.data)
      return { reading }
    } catch {
      return reply.status(502).send({
        error: { code: 'READING_GENERATION_FAILED', message: '奇门详解暂时无法生成，请稍后重试' }
      })
    }
  })
  return app
}

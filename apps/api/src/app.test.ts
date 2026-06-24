import { describe, expect, it, vi } from 'vitest'
import { buildApp, type ReadingRequest } from './app'

const validReadingRequest: ReadingRequest = {
  question: '近期工作是否适合推进',
  chart: {
    timeText: '2026-06-19 15:30',
    solarTerm: '芒种',
    yuan: '下元',
    dun: '阳遁',
    juNumber: 9,
    dayGanzhi: '丙午',
    hourGanzhi: '丙申',
    keyPalace: { name: '艮八宫', direction: '东北', door: '生门', star: '天任', god: '六合' },
    valueSymbol: { palace: '坎一宫', star: '天蓬', god: '值符' },
    valueEnvoy: { palace: '艮八宫', door: '生门' }
  },
  basicReading: {
    summary: '本局有可为之机。',
    suitable: '宜稳中求进。',
    avoid: '忌贪快冒进。',
    advice: '先定人事，再定时机。'
  }
}

describe('api', () => {
  it('returns health status', async () => {
    const app = buildApp({ generateReading: vi.fn() })
    const response = await app.inject({ method: 'GET', url: '/api/health' })
    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ ok: true })
  })

  it('rejects an empty question', async () => {
    const app = buildApp({ generateReading: vi.fn() })
    const response = await app.inject({
      method: 'POST',
      url: '/api/readings',
      payload: { ...validReadingRequest, question: '' }
    })
    expect(response.statusCode).toBe(400)
  })

  it('returns a generated reading', async () => {
    const app = buildApp({ generateReading: vi.fn().mockResolvedValue('详解内容') })
    const response = await app.inject({
      method: 'POST',
      url: '/api/readings',
      payload: validReadingRequest
    })
    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ reading: '详解内容' })
  })

  it('hides provider errors', async () => {
    const app = buildApp({ generateReading: vi.fn().mockRejectedValue(new Error('provider secret error')) })
    const response = await app.inject({
      method: 'POST',
      url: '/api/readings',
      payload: validReadingRequest
    })
    expect(response.statusCode).toBe(502)
    expect(response.body).not.toContain('provider secret error')
  })
})

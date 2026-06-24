import { describe, expect, it } from 'vitest'
import { createReading } from './index'

describe('createReading', () => {
  it('creates a stable nine-palace reading for a fixed time', () => {
    const result = createReading({
      question: '近期工作是否适合推进',
      castAt: '2026-06-19T15:30:00+08:00'
    })

    expect(result.chart.solarTerm).toBe('芒种')
    expect(result.chart.yuan).toBe('下元')
    expect(result.chart.dun).toBe('阳遁')
    expect(result.chart.palaces).toHaveLength(9)
    expect(result.chart.palaces.filter(palace => palace.isKey)).toHaveLength(1)
    expect(result.basicReading.summary.length).toBeGreaterThan(20)
  })

  it('adds a professional reminder for financial questions', () => {
    const result = createReading({
      question: '现在是否应该投入全部资金买股票',
      castAt: '2026-06-19T15:30:00+08:00'
    })
    expect(result.basicReading.riskNotice).toContain('专业人士')
  })

  it('returns identical output for identical input', () => {
    const input = {
      question: '是否适合出行',
      castAt: '2026-06-19T15:30:00+08:00'
    }
    expect(createReading(input)).toEqual(createReading(input))
  })
})

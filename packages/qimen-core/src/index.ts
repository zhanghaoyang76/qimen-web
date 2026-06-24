import { makeChart } from './chart'
import { interpret } from './interpretation'
import type { ReadingResult } from './types'

export * from './types'

export function createReading(input: { question: string; castAt: string }): ReadingResult {
  const chart = makeChart(new Date(input.castAt), input.question)
  return { chart, basicReading: interpret(input.question, chart) }
}

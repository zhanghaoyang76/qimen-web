import type { BasicReading, QimenChart } from '@qimen/core'

export type ReadingRequest = {
  question: string
  chart: QimenChart
  basicReading: BasicReading
}

export async function requestDeepReading(input: ReadingRequest): Promise<string> {
  const response = await fetch('/api/readings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input)
  })
  const data = await response.json()
  if (!response.ok || typeof data.reading !== 'string') {
    throw new Error(data?.error?.message ?? '奇门详解暂时无法生成')
  }
  return data.reading
}

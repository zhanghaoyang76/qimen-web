import { config } from '../config.js'
import type { ReadingRequest } from '../app.js'

function prompt(input: ReadingRequest) {
  const key = input.chart.keyPalace
  return [
    '你是面向大众的奇门遁甲文化解读助手。',
    '请用中文白话生成“奇门详解”，分为局势、关键、应对、提醒四段，每段60至120字。',
    '语气沉稳、有古意但易懂；不得恐吓，不得使用保证、一定、必然等绝对承诺。',
    '结尾说明仅供传统文化娱乐参考，不替代医疗、法律、金融等专业建议。',
    `用户所问：${input.question}`,
    `起局：${input.chart.timeText}，${input.chart.solarTerm}${input.chart.yuan}，${input.chart.dun}${input.chart.juNumber}局`,
    `干支：${input.chart.dayGanzhi}日，${input.chart.hourGanzhi}时`,
    `关键宫：${key.name}，${key.direction}，${key.door}，${key.star}，${key.god}`,
    `基础解读：${input.basicReading.summary}`,
    `宜：${input.basicReading.suitable}`,
    `忌：${input.basicReading.avoid}`,
    `提醒：${input.basicReading.advice}`
  ].join('\n')
}

export async function generateZhipuReading(input: ReadingRequest) {
  if (!config.zhipuApiKey) throw new Error('ZHIPU_API_KEY_MISSING')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), config.zhipuTimeoutMs)
  try {
    const response = await fetch(`${config.zhipuBaseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        authorization: `Bearer ${config.zhipuApiKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: config.zhipuModel,
        messages: [{ role: 'user', content: prompt(input) }],
        temperature: 0.7,
        max_tokens: 1000,
        stream: false
      })
    })
    if (!response.ok) throw new Error(`ZHIPU_HTTP_${response.status}`)
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) throw new Error('ZHIPU_EMPTY_RESPONSE')
    return content
  } finally {
    clearTimeout(timeout)
  }
}

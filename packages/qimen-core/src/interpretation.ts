import type { BasicReading, QimenChart } from './types'

const RISK_WORDS = ['生病', '疾病', '癌', '手术', '股票', '基金', '投资', '借贷', '官司', '诉讼', '离婚', '自杀', '自伤']

export function interpret(question: string, chart: QimenChart): BasicReading {
  const key = chart.keyPalace
  const level = key.score >= 2 ? '吉' : key.score <= -2 ? '凶' : '平'
  const summaries = {
    吉: `本局关键落${key.name}，得${key.door}、${key.star}相临，象有可为之机。所问之事可趁势而行，但须守正，不宜躁进。`,
    平: `本局关键落${key.name}，门星之象平稳，吉凶未定。此事尚有回旋余地，宜先明辨虚实，再定进退。`,
    凶: `本局关键落${key.name}，逢${key.door}，象中有阻。所问之事不宜强求，宜退一步审势，避开口舌与反复。`
  } as const
  const risky = RISK_WORDS.some(word => question.includes(word))

  return {
    level,
    summary: summaries[level],
    suitable: level === '吉' ? `宜顺势推进，${key.door}主有可为之机。` : '宜先观望，整理线索，待时机明朗再动。',
    avoid: level === '凶' ? '忌强行推进，忌口舌争执，忌孤注一掷。' : '忌贪快冒进，凡事留有余地。',
    advice: `可留意${key.direction}方向或与${key.god}、${key.star}所象相关的人事变化，凡事以稳为上。`,
    riskNotice: risky ? '此问涉及高风险事项，本断仅作娱乐参考；现实决策请咨询专业人士。' : undefined
  }
}

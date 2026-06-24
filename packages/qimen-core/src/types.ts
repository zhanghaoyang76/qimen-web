export type Palace = {
  id: number
  name: string
  direction: string
  door: string
  star: string
  god: string
  heavenlyStem: string
  earthlyStem: string
  score: number
  isKey: boolean
}

export type QimenChart = {
  castAt: string
  timeText: string
  solarTerm: string
  yuan: '上元' | '中元' | '下元'
  dun: '阳遁' | '阴遁'
  juNumber: number
  dayGanzhi: string
  hourGanzhi: string
  palaces: Palace[]
  keyPalace: Palace
  valueSymbol: { palace: string; star: string; god: string }
  valueEnvoy: { palace: string; door: string }
}

export type BasicReading = {
  level: '吉' | '平' | '凶'
  summary: string
  suitable: string
  avoid: string
  advice: string
  riskNotice?: string
}

export type ReadingResult = {
  chart: QimenChart
  basicReading: BasicReading
}

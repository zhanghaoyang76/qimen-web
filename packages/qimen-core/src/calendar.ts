const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export const SOLAR_TERMS = [
  { name: '小寒', month: 1, day: 6, dun: '阳遁', ju: [2, 8, 5] },
  { name: '大寒', month: 1, day: 20, dun: '阳遁', ju: [3, 9, 6] },
  { name: '立春', month: 2, day: 4, dun: '阳遁', ju: [8, 5, 2] },
  { name: '雨水', month: 2, day: 19, dun: '阳遁', ju: [9, 6, 3] },
  { name: '惊蛰', month: 3, day: 6, dun: '阳遁', ju: [1, 7, 4] },
  { name: '春分', month: 3, day: 21, dun: '阳遁', ju: [3, 9, 6] },
  { name: '清明', month: 4, day: 5, dun: '阳遁', ju: [4, 1, 7] },
  { name: '谷雨', month: 4, day: 20, dun: '阳遁', ju: [5, 2, 8] },
  { name: '立夏', month: 5, day: 6, dun: '阳遁', ju: [4, 1, 7] },
  { name: '小满', month: 5, day: 21, dun: '阳遁', ju: [5, 2, 8] },
  { name: '芒种', month: 6, day: 6, dun: '阳遁', ju: [6, 3, 9] },
  { name: '夏至', month: 6, day: 21, dun: '阴遁', ju: [9, 3, 6] },
  { name: '小暑', month: 7, day: 7, dun: '阴遁', ju: [8, 2, 5] },
  { name: '大暑', month: 7, day: 23, dun: '阴遁', ju: [7, 1, 4] },
  { name: '立秋', month: 8, day: 8, dun: '阴遁', ju: [2, 5, 8] },
  { name: '处暑', month: 8, day: 23, dun: '阴遁', ju: [1, 4, 7] },
  { name: '白露', month: 9, day: 8, dun: '阴遁', ju: [9, 3, 6] },
  { name: '秋分', month: 9, day: 23, dun: '阴遁', ju: [7, 1, 4] },
  { name: '寒露', month: 10, day: 8, dun: '阴遁', ju: [6, 9, 3] },
  { name: '霜降', month: 10, day: 24, dun: '阴遁', ju: [5, 8, 2] },
  { name: '立冬', month: 11, day: 8, dun: '阴遁', ju: [6, 9, 3] },
  { name: '小雪', month: 11, day: 22, dun: '阴遁', ju: [5, 8, 2] },
  { name: '大雪', month: 12, day: 7, dun: '阴遁', ju: [4, 7, 1] },
  { name: '冬至', month: 12, day: 22, dun: '阳遁', ju: [1, 7, 4] }
] as const

function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function formatDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function getCurrentTerm(date: Date) {
  const year = date.getFullYear()
  let current = SOLAR_TERMS.at(-1)!
  let currentDate = new Date(year - 1, current.month - 1, current.day)
  for (const term of SOLAR_TERMS) {
    const termDate = new Date(year, term.month - 1, term.day)
    if (termDate <= date && termDate >= currentDate) {
      current = term
      currentDate = termDate
    }
  }
  return { term: current, start: currentDate }
}

export function getYuan(date: Date, termStart: Date) {
  const days = Math.floor((date.getTime() - termStart.getTime()) / 86_400_000)
  if (days < 5) return { name: '上元' as const, index: 0 }
  if (days < 10) return { name: '中元' as const, index: 1 }
  return { name: '下元' as const, index: 2 }
}

function ganzhi(index: number) {
  return STEMS[index % 10] + BRANCHES[index % 12]
}

export function getGanzhi(date: Date) {
  const base = new Date(1900, 0, 31)
  const dayIndex = ((Math.floor((date.getTime() - base.getTime()) / 86_400_000) % 60) + 60) % 60
  const hour = date.getHours()
  const branchIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12
  const hourIndex = (dayIndex % 5) * 12 + branchIndex
  return { dayGanzhi: ganzhi(dayIndex), hourGanzhi: ganzhi(hourIndex), branchIndex }
}

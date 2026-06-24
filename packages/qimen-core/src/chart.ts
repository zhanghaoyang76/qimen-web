import { formatDate, getCurrentTerm, getGanzhi, getYuan } from './calendar'
import type { Palace, QimenChart } from './types'

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const DOORS = ['休门', '生门', '伤门', '杜门', '景门', '死门', '惊门', '开门']
const STARS = ['天蓬', '天任', '天冲', '天辅', '天英', '天芮', '天柱', '天心', '天禽']
const GODS = ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天']
const PALACES = [
  { id: 4, name: '巽四宫', direction: '东南' },
  { id: 9, name: '离九宫', direction: '正南' },
  { id: 2, name: '坤二宫', direction: '西南' },
  { id: 3, name: '震三宫', direction: '正东' },
  { id: 5, name: '中五宫', direction: '中宫' },
  { id: 7, name: '兑七宫', direction: '正西' },
  { id: 8, name: '艮八宫', direction: '东北' },
  { id: 1, name: '坎一宫', direction: '正北' },
  { id: 6, name: '乾六宫', direction: '西北' }
]

function rotate<T>(items: T[], amount: number) {
  return items.map((_, index) => items[(index + amount) % items.length])
}

function scoreDoor(door: string) {
  if (['开门', '生门', '休门'].includes(door)) return 2
  if (['景门', '杜门'].includes(door)) return 0
  if (['伤门', '惊门'].includes(door)) return -1
  return -2
}

function keyIndex(question: string, date: Date) {
  const seed = `${question}${date.getFullYear()}${date.getMonth()}${date.getDate()}${date.getHours()}`
  return [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PALACES.length
}

export function makeChart(date: Date, question: string): QimenChart {
  const { term, start } = getCurrentTerm(date)
  const yuan = getYuan(date, start)
  const juNumber = term.ju[yuan.index]
  const { dayGanzhi, hourGanzhi, branchIndex } = getGanzhi(date)
  const direction = term.dun === '阳遁' ? 1 : -1
  const offset = (juNumber - 1) * direction + branchIndex
  const doors = rotate(DOORS, ((offset % DOORS.length) + DOORS.length) % DOORS.length)
  const stars = rotate(STARS, ((offset % STARS.length) + STARS.length) % STARS.length)
  const gods = rotate(GODS, ((offset % GODS.length) + GODS.length) % GODS.length)
  const selected = keyIndex(question, date)
  const palaces: Palace[] = PALACES.map((palace, index) => {
    const stemIndex = (index + juNumber + branchIndex) % STEMS.length
    const door = doors[index % doors.length]
    return {
      ...palace,
      door,
      star: stars[index % stars.length],
      god: gods[index % gods.length],
      heavenlyStem: STEMS[stemIndex],
      earthlyStem: STEMS[(stemIndex + 5) % STEMS.length],
      score: scoreDoor(door),
      isKey: index === selected
    }
  })
  const keyPalace = palaces[selected]
  const symbol = palaces.find(palace => palace.god === '值符') ?? palaces[0]

  return {
    castAt: date.toISOString(),
    timeText: formatDate(date),
    solarTerm: term.name,
    yuan: yuan.name,
    dun: term.dun,
    juNumber,
    dayGanzhi,
    hourGanzhi,
    palaces,
    keyPalace,
    valueSymbol: { palace: symbol.name, star: symbol.star, god: symbol.god },
    valueEnvoy: { palace: keyPalace.name, door: keyPalace.door }
  }
}

/** Детерминированный генератор: графики одинаковы при каждом запуске. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DAY = 86_400_000
const HOUR = 3_600_000

export interface DayUsage {
  at: number
  label: string
  /** литры */
  cold: number
  hot: number
  /** кВт·ч */
  power: number
}

export interface TempPoint {
  at: number
  living: number
  bedroom: number
  kitchen: number
}

const today = new Date()
today.setHours(0, 0, 0, 0)
const todayStart = today.getTime()

const dayLabel = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })

function makeUsage(): DayUsage[] {
  const rnd = mulberry32(42)
  return Array.from({ length: 60 }, (_, i) => {
    const at = todayStart - (60 - i) * DAY + 12 * HOUR
    const weekday = new Date(at).getDay()
    const weekend = weekday === 0 || weekday === 6 ? 1.3 : 1
    // Предыдущий месяц чуть расточительнее текущего.
    const before = i < 30 ? 1.1 : 1
    return {
      at,
      label: dayLabel.format(at).replace('.', ''),
      cold: Math.round((95 + rnd() * 60) * weekend * before),
      hot: Math.round((55 + rnd() * 45) * weekend * before),
      power: Math.round((5 + rnd() * 2.6) * weekend * before * 10) / 10,
    }
  })
}

const usage = makeUsage()
export const LAST_MONTH = usage.slice(0, 30)
export const THIS_MONTH = usage.slice(30)

export const sum = (days: DayUsage[], key: 'cold' | 'hot' | 'power') =>
  days.reduce((acc, d) => acc + d[key], 0)

/** Температура по комнатам за 30 дней, точка каждые 3 часа. */
function makeTemps(): TempPoint[] {
  const rnd = mulberry32(7)
  const round = (n: number) => Math.round(n * 10) / 10
  return Array.from({ length: 30 * 8 }, (_, i) => {
    const at = todayStart - 30 * DAY + i * 3 * HOUR
    const hour = new Date(at).getHours()
    const night = hour < 7 || hour >= 23
    const wave = Math.sin(((hour - 9) / 24) * Math.PI * 2)
    return {
      at,
      living: round((night ? 20.4 : 22) + wave * 0.5 + rnd() * 0.6),
      bedroom: round((night ? 19.1 : 20.8) + wave * 0.4 + rnd() * 0.6),
      kitchen: round((night ? 21.7 : 23) + wave * 0.7 + rnd() * 0.8),
    }
  })
}

export const TEMPS_MONTH = makeTemps()
export const TEMPS_WEEK = TEMPS_MONTH.slice(-7 * 8)

/** Примерные тарифы для демо, ₽. */
const TARIFF = { cold: 60, hot: 270, power: 7 }
const HEATING_COST = 2900

export const COSTS = [
  { key: 'cold', name: 'Холодная вода', value: Math.round((sum(THIS_MONTH, 'cold') / 1000) * TARIFF.cold) },
  { key: 'hot', name: 'Горячая вода', value: Math.round((sum(THIS_MONTH, 'hot') / 1000) * TARIFF.hot) },
  { key: 'heating', name: 'Отопление', value: HEATING_COST },
  { key: 'power', name: 'Электричество', value: Math.round(sum(THIS_MONTH, 'power') * TARIFF.power) },
] as const

export const HEATING_SAVED = 480
export const PREVENTED_BASE = 1

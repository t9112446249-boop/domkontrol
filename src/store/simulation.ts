import type { HeatedRoom, Sensor } from '../types'
import { get, set, targetOf } from './useHome'

const jitter = (amount: number) => (Math.random() - 0.5) * 2 * amount
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

function tick() {
  const { sensors, thermostats, valve, waterToday } = get()
  const now = Date.now()
  const flowing = valve.state === 'open'
  const cold = flowing ? Math.random() * 0.5 : 0
  const hot = flowing ? Math.random() * 0.3 : 0

  const next = sensors.map((s): Sensor => {
    if (s.status === 'offline') return s
    // Климат и счётчики присылают данные каждый раз, остальные — примерно через раз.
    const regular = s.type === 'climate' || s.type === 'meter'
    if (!regular && Math.random() > 0.45) return s
    const fresh = { ...s, updatedAt: now }

    if (s.type === 'climate') {
      const windowOpen = sensors.some((w) => w.type === 'window' && w.room === s.room && w.open)
      const heated = s.room in thermostats ? targetOf(thermostats[s.room as HeatedRoom]) : 22.8
      const goal = windowOpen ? 15 : heated
      fresh.temp = clamp(s.temp! + (goal - s.temp!) * 0.05 + jitter(0.12), 12, 28)
      fresh.humidity = clamp(s.humidity! + jitter(0.7), 32, 62)
    }
    if (s.id === 'meter-cold') fresh.reading = s.reading! + cold / 1000
    if (s.id === 'meter-hot') fresh.reading = s.reading! + hot / 1000
    if (s.id === 'meter-power') fresh.reading = s.reading! + Math.random() * 0.002
    return fresh
  })
  set({ sensors: next, waterToday: waterToday + cold + hot })
}

/** Запускает имитацию показаний, возвращает функцию остановки. */
export function startSimulation() {
  let id = 0
  const schedule = () => {
    id = window.setTimeout(() => {
      tick()
      schedule()
    }, 3000 + Math.random() * 2000)
  }
  schedule()
  return () => window.clearTimeout(id)
}

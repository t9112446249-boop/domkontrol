import type { Status } from '../types'

export const FLOORS = 9
export const RISERS = 4

export interface Flat {
  floor: number
  riser: number
  status: Status
  /** Обезличенное описание: без имён и сведений о том, кто дома. */
  note: string
}

/** Стояк 2: в четырёх квартирах подряд падает температура. */
export const COLD_RISER = 2
const COLD: Record<number, string> = {
  3: '19,8 → 15,1 °C за 2 часа',
  4: '20,4 → 14,6 °C за 2 часа',
  5: '21,0 → 14,2 °C за 2 часа',
  6: '20,1 → 15,4 °C за 2 часа',
}

export const FLATS: Flat[] = Array.from({ length: FLOORS * RISERS }, (_, i) => {
  const floor = FLOORS - Math.floor(i / RISERS)
  const riser = (i % RISERS) + 1
  if (riser === COLD_RISER && COLD[floor]) {
    return { floor, riser, status: 'warn', note: `Падает температура: ${COLD[floor]}` }
  }
  if (floor === 8 && riser === 4) return { floor, riser, status: 'offline', note: 'Хаб не на связи 3 часа' }
  return { floor, riser, status: 'ok', note: 'Событий нет' }
})

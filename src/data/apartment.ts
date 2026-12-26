import type { HomeEvent, Member, RoomId, Rule, Sensor } from '../types'

export const ROOMS: Record<RoomId, string> = {
  kitchen: 'Кухня',
  bath: 'Ванная',
  living: 'Гостиная',
  bedroom: 'Спальня',
  hall: 'Прихожая',
}

/** Наша квартира в схеме дома УК. */
export const OUR_FLAT = { floor: 5, riser: 3 }

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export function createSensors(now: number): Sensor[] {
  const s = (sensor: Omit<Sensor, 'status' | 'updatedAt'>, ago: number): Sensor => ({
    status: 'ok',
    updatedAt: now - ago * 1000,
    ...sensor,
  })
  return [
    s({ id: 'leak-bath', type: 'leak', room: 'bath', name: 'Протечка: ванная', battery: 86 }, 8),
    s({ id: 'leak-sink', type: 'leak', room: 'kitchen', name: 'Протечка: под мойкой', battery: 64 }, 14),
    s({ id: 'leak-washer', type: 'leak', room: 'kitchen', name: 'Протечка: стиральная машина', battery: 17 }, 11),
    s({ id: 'climate-living', type: 'climate', room: 'living', name: 'Климат: гостиная', battery: 78, temp: 22.3, humidity: 43 }, 4),
    s({ id: 'climate-bedroom', type: 'climate', room: 'bedroom', name: 'Климат: спальня', battery: 81, temp: 21.4, humidity: 46 }, 6),
    s({ id: 'climate-kitchen', type: 'climate', room: 'kitchen', name: 'Климат: кухня', battery: 55, temp: 22.9, humidity: 48 }, 3),
    s({ id: 'smoke-hall', type: 'smoke', room: 'hall', name: 'Датчик дыма', battery: 92 }, 9),
    s({ id: 'gas-kitchen', type: 'gas', room: 'kitchen', name: 'Сигнализатор газа с клапаном', battery: null, gasValve: 'open' }, 5),
    s({ id: 'window-living', type: 'window', room: 'living', name: 'Окно: гостиная', battery: 73, open: false }, 16),
    s({ id: 'window-bedroom', type: 'window', room: 'bedroom', name: 'Окно: спальня', battery: 69, open: false }, 12),
    s({ id: 'meter-cold', type: 'meter', room: 'bath', name: 'Счётчик холодной воды', battery: 88, reading: 184.312, unit: 'м³' }, 7),
    s({ id: 'meter-hot', type: 'meter', room: 'bath', name: 'Счётчик горячей воды', battery: 87, reading: 97.846, unit: 'м³' }, 7),
    s({ id: 'meter-power', type: 'meter', room: 'hall', name: 'Счётчик электричества', battery: null, reading: 12483.6, unit: 'кВт·ч' }, 5),
  ]
}

export function createRules(): Rule[] {
  return [
    {
      id: 'leak',
      trigger: 'leak',
      title: 'Протечка → закрыть кран + сирена',
      description: 'Хранится и выполняется в хабе квартиры, работает без интернета.',
      enabled: true,
    },
    {
      id: 'window',
      trigger: 'window',
      title: 'Окно открыто → снизить нагрев',
      description: 'Термоголовка держит 16 °C, пока окно не закроют.',
      enabled: true,
    },
    {
      id: 'away',
      trigger: 'away',
      title: 'Уехал → 18 °C + охрана',
      description: 'Экономит тепло и следит за окнами, пока никого нет дома.',
      enabled: true,
    },
    {
      id: 'offline',
      trigger: 'offline',
      title: 'Датчик не на связи 2 ч → уведомление',
      description: 'Сообщение придёт через бота и попадёт в журнал.',
      enabled: true,
    },
  ]
}

export const INITIAL_MEMBERS: Member[] = [
  { id: 1, name: 'Сергей', role: 'owner' },
  { id: 2, name: 'Анна', role: 'family' },
]

/** Журнал за последние 30 дней, новые записи сверху. */
export function createEvents(now: number): HomeEvent[] {
  const list: [number, HomeEvent['source'], HomeEvent['status'], string][] = [
    [35 * MIN, 'meter', 'ok', 'Показания счётчиков обновлены'],
    [3 * HOUR, 'heating', 'ok', 'Дневной режим: гостиная 22 °C, спальня 21 °C'],
    [9 * HOUR, 'meter', 'ok', 'Ночью расход воды 0 л, скрытых утечек нет'],
    [14 * HOUR, 'heating', 'ok', 'Ночной режим: нагрев снижен до 19 °C'],
    [1.4 * DAY, 'leak', 'warn', 'Датчик на кухне: заряд ниже 20%, замените батарейку'],
    [2.2 * DAY, 'window', 'ok', 'Окно в гостиной закрыто, нагрев восстановлен'],
    [2.25 * DAY, 'window', 'warn', 'Окно в гостиной открыто, нагрев снижен'],
    [5 * DAY, 'mode', 'ok', 'Сергей включил режим «Дома»'],
    [7.1 * DAY, 'mode', 'ok', 'Анна включила режим «Уехал»'],
    [9 * DAY, 'valve', 'ok', 'Плановая проверка: кран исправен'],
    [12.3 * DAY, 'smoke', 'ok', 'Самопроверка датчика дыма пройдена'],
    [13 * DAY, 'gas', 'ok', 'Сигнализатор газа: клапан открыт, норма'],
    [17.6 * DAY, 'leak', 'ok', 'Протечка устранена, подача воды восстановлена'],
    [17.7 * DAY, 'leak', 'alarm', 'Протечка: кухня, стиральная машина. Вода перекрыта автоматически'],
    [21 * DAY, 'smoke', 'warn', 'Дым: прихожая. Сергей отметил тревогу как ложную'],
    [24 * DAY, 'meter', 'ok', 'Показания переданы в управляющую компанию'],
    [28 * DAY, 'gas', 'ok', 'Самопроверка сигнализатора газа пройдена'],
  ]
  return list.map(([ago, source, status, text], i) => ({ id: -i - 1, at: now - ago, source, status, text }))
}

export const LAST_VALVE_CHECK_AGO = 9 * DAY

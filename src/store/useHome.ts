import { create } from 'zustand'
import { createEvents, createRules, createSensors, INITIAL_MEMBERS, LAST_VALVE_CHECK_AGO } from '../data/apartment'
import { PREVENTED_BASE } from '../data/history'
import type {
  Alarm,
  BotMessage,
  HeatedRoom,
  HomeEvent,
  Member,
  Mode,
  Rule,
  Schedule,
  Sensor,
  Status,
  Thermostat,
  Toast,
  Valve,
} from '../types'

export interface HomeState {
  sensors: Sensor[]
  valve: Valve
  thermostats: Record<HeatedRoom, Thermostat>
  schedule: Schedule
  siren: boolean
  mode: Mode
  guard: boolean
  online: boolean
  rules: Rule[]
  events: HomeEvent[]
  alarms: Alarm[]
  messages: BotMessage[]
  /** Сообщения, которые ждут восстановления интернета. */
  botQueue: BotMessage[]
  botTyping: boolean
  botUnread: number
  /** Команды, которые сейчас выполняются. */
  pending: Record<string, boolean>
  toasts: Toast[]
  waterToday: number
  prevented: number
  falseAlarms: Record<string, number>
  metersSentAt: number | null
  members: Member[]
  tickets: { id: number; at: number; closed: boolean }[]
}

/** До какой температуры снижается нагрев при открытом окне. */
export const WINDOW_TEMP = 16

export function createInitialState(): HomeState {
  const now = Date.now()
  return {
    sensors: createSensors(now),
    valve: { state: 'open', auto: false, lastCheck: now - LAST_VALVE_CHECK_AGO, checking: false, checkResult: null },
    thermostats: { living: { base: 22, reduced: false }, bedroom: { base: 21, reduced: false } },
    schedule: { dayStart: '07:00', nightStart: '23:00', day: 22, night: 19 },
    siren: false,
    mode: 'home',
    guard: false,
    online: true,
    rules: createRules(),
    events: createEvents(now),
    alarms: [],
    messages: [
      {
        id: 0,
        from: 'bot',
        at: now - 60_000,
        text: 'Здравствуйте, Сергей! Я сообщу о протечке, дыме и газе и выполню простые команды.',
      },
    ],
    botQueue: [],
    botTyping: false,
    botUnread: 0,
    pending: {},
    toasts: [],
    waterToday: 74,
    prevented: PREVENTED_BASE,
    falseAlarms: {},
    metersSentAt: null,
    members: INITIAL_MEMBERS,
    tickets: [],
  }
}

export const useHome = create<HomeState>()(() => createInitialState())

export const get = useHome.getState
export const set = useHome.setState

export const getSensor = (id: string) => get().sensors.find((s) => s.id === id)!

export function patchSensor(id: string, patch: Partial<Sensor>) {
  set((s) => ({
    sensors: s.sensors.map((x) => (x.id === id ? { ...x, updatedAt: Date.now(), ...patch } : x)),
  }))
}

export const ruleOn = (id: string) => get().rules.some((r) => r.id === id && r.enabled)

export const targetOf = (t: Thermostat) => (t.reduced ? WINDOW_TEMP : t.base)

export function overallStatus(sensors: Sensor[]): Status {
  if (sensors.some((s) => s.status === 'alarm')) return 'alarm'
  if (sensors.some((s) => s.status === 'warn')) return 'warn'
  if (sensors.some((s) => s.status === 'offline')) return 'offline'
  return 'ok'
}

export function averageTemp(sensors: Sensor[]) {
  const temps = sensors.flatMap((s) => (s.temp === undefined ? [] : [s.temp]))
  return temps.reduce((a, b) => a + b, 0) / temps.length
}

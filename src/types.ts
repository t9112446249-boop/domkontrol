export type RoomId = 'kitchen' | 'bath' | 'living' | 'bedroom' | 'hall'
export type HeatedRoom = 'living' | 'bedroom'
export type SensorType = 'leak' | 'climate' | 'smoke' | 'gas' | 'window' | 'meter'
export type Status = 'ok' | 'warn' | 'alarm' | 'offline'
export type Mode = 'home' | 'away' | 'night'

export interface Sensor {
  id: string
  type: SensorType
  room: RoomId
  name: string
  status: Status
  /** Заряд батареи, %. null — питание от сети. */
  battery: number | null
  updatedAt: number
  temp?: number
  humidity?: number
  open?: boolean
  gasValve?: 'open' | 'closed'
  reading?: number
  unit?: string
}

export interface Valve {
  state: 'open' | 'closed' | 'opening' | 'closing'
  /** Закрыт автоматикой, а не жителем. */
  auto: boolean
  lastCheck: number
  checking: boolean
  checkResult: string | null
}

export interface Thermostat {
  /** Температура, которую задал житель или режим. */
  base: number
  /** Нагрев снижен из-за открытого окна. */
  reduced: boolean
}

export interface Schedule {
  dayStart: string
  nightStart: string
  day: number
  night: number
}

export type AlarmKind = 'leak' | 'smoke' | 'gas'

export interface Alarm {
  kind: AlarmKind
  title: string
  text: string
  note?: string
  at: number
  /** Полноэкранное окно свёрнуто в полоску. */
  hidden: boolean
}

export type EventSource = SensorType | 'valve' | 'mode' | 'system' | 'heating'

export interface HomeEvent {
  id: number
  at: number
  source: EventSource
  status: Status
  text: string
}

export type BotAction =
  | 'askOpenValve'
  | 'openValve'
  | 'closeValve'
  | 'cancel'
  | 'falseLeak'
  | 'callUk'
  | 'confirmSmoke'
  | 'falseSmoke'
  | 'confirmGas'

export interface BotButton {
  label: string
  action: BotAction
}

export interface BotMessage {
  id: number
  from: 'bot' | 'user'
  text: string
  at: number
  buttons?: BotButton[]
  /** Подпись нажатой кнопки. */
  answered?: string
}

export type RuleTrigger = 'leak' | 'smoke' | 'gas' | 'window' | 'away' | 'offline'
export type RuleAction = 'notify' | 'siren' | 'closeValve' | 'lowerHeat'

export interface Rule {
  id: string
  title: string
  description: string
  enabled: boolean
  trigger: RuleTrigger
  /** Есть только у правил, созданных в конструкторе. */
  customAction?: RuleAction
}

export type Role = 'owner' | 'family' | 'trusted'

export interface Member {
  id: number
  name: string
  role: Role
}

export interface Toast {
  id: number
  text: string
  tone: 'success' | 'error' | 'info'
}

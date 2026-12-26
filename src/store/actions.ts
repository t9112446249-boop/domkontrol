import { ROOMS } from '../data/apartment'
import type { AlarmKind, HeatedRoom, Mode, Role, Rule, Schedule } from '../types'
import { botSay, logEvent, newId, toast } from './notify'
import { later } from './timers'
import { get, patchSensor, ruleOn, set } from './useHome'

const setPending = (key: string, on: boolean) => set((s) => ({ pending: { ...s.pending, [key]: on } }))

/** Команда устройству: 1–2 с ожидания, затем результат и toast. */
function command(key: string, done: () => void, message = 'Команда выполнена') {
  if (get().pending[key]) return
  setPending(key, true)
  later(1000 + Math.random() * 900, () => {
    setPending(key, false)
    done()
    toast(message)
  })
}

const patchValve = (patch: Partial<ReturnType<typeof get>['valve']>) =>
  set((s) => ({ valve: { ...s.valve, ...patch } }))

// ---------- Кран ----------

/** Аварийное закрытие прерывает ручные команды: их номер устаревает. */
let valveCommand = 0

const valveBusy = () => {
  const { valve } = get()
  return valve.checking || valve.state === 'opening' || valve.state === 'closing'
}

export function closeValve(who = 'Сергей') {
  if (valveBusy() || get().valve.state === 'closed') return
  const id = ++valveCommand
  patchValve({ state: 'closing', auto: false, checkResult: null })
  later(1000 + Math.random() * 900, () => {
    if (id !== valveCommand) return
    patchValve({ state: 'closed' })
    logEvent('valve', 'ok', `Кран закрыт: ${who}`)
    toast('Команда выполнена')
  })
}

/** Перед вызовом интерфейс обязан запросить подтверждение. */
export function openValve(who = 'Сергей', onDone?: () => void) {
  if (valveBusy() || get().valve.state === 'open') return
  const id = ++valveCommand
  patchValve({ state: 'opening', checkResult: null })
  later(1000 + Math.random() * 900, () => {
    if (id !== valveCommand) return
    patchValve({ state: 'open', auto: false })
    const hadLeak = get().sensors.some((s) => s.type === 'leak' && s.status === 'alarm')
    if (hadLeak) dryLeakSensors()
    logEvent('valve', 'ok', hadLeak ? 'Протечка устранена, подача воды восстановлена' : `Кран открыт: ${who}`)
    toast('Команда выполнена')
    onDone?.()
  })
}

/** Закрытие крана автоматикой хаба. */
export function autoCloseValve(onClosed: () => void) {
  const id = ++valveCommand
  if (get().valve.state === 'closed') {
    onClosed()
    return
  }
  patchValve({ state: 'closing', auto: true, checking: false, checkResult: null })
  later(1200, () => {
    if (id !== valveCommand) return
    patchValve({ state: 'closed' })
    onClosed()
  })
}

export function checkValve() {
  if (valveBusy()) return
  const id = ++valveCommand
  patchValve({ checking: true, checkResult: null })
  later(3000, () => {
    if (id !== valveCommand) return
    patchValve({ checking: false, checkResult: 'Кран исправен', lastCheck: Date.now() })
    logEvent('valve', 'ok', 'Проверка по запросу: кран исправен')
    toast('Кран исправен')
  })
}

// ---------- Тревоги ----------

export function hideAlarm(kind: AlarmKind) {
  set((s) => ({ alarms: s.alarms.map((a) => (a.kind === kind ? { ...a, hidden: true } : a)) }))
}

function removeAlarm(kind: AlarmKind) {
  set((s) => {
    const alarms = s.alarms.filter((a) => a.kind !== kind)
    return { alarms, siren: s.siren && alarms.some((a) => a.kind !== 'gas') }
  })
}

export const muteSiren = () => {
  set({ siren: false })
  logEvent('system', 'ok', 'Сирена выключена жителем')
}

function dryLeakSensors() {
  get()
    .sensors.filter((s) => s.type === 'leak' && s.status === 'alarm')
    .forEach((s) => patchSensor(s.id, { status: 'ok' }))
  removeAlarm('leak')
}

function countFalse(sensorId: string) {
  const n = (get().falseAlarms[sensorId] ?? 0) + 1
  set((s) => ({ falseAlarms: { ...s.falseAlarms, [sensorId]: n } }))
  return n > 1 ? ' Датчик ошибся повторно, советуем его проверить.' : ''
}

export function falseLeak(who = 'Сергей') {
  if (!get().alarms.some((a) => a.kind === 'leak')) return
  dryLeakSensors()
  if (get().valve.auto) set((s) => ({ prevented: s.prevented - 1 }))
  const advice = countFalse('leak-bath')
  logEvent('leak', 'warn', `Протечка: ванная. ${who} отметил тревогу как ложную`)
  const closed = get().valve.state !== 'open'
  botSay(
    `Отмечено как ложная тревога.${advice}${closed ? ' Кран пока закрыт.' : ''}`,
    closed ? [{ label: 'Открыть кран', action: 'askOpenValve' }] : undefined,
  )
}

export function falseSmoke(who = 'Сергей') {
  if (!get().alarms.some((a) => a.kind === 'smoke')) return
  patchSensor('smoke-hall', { status: 'ok' })
  removeAlarm('smoke')
  const advice = countFalse('smoke-hall')
  logEvent('smoke', 'warn', `Дым: прихожая. ${who} отметил тревогу как ложную`)
  botSay(`Отмечено как ложная тревога.${advice}`)
}

export function confirmSmoke(who = 'Сергей') {
  if (!get().alarms.some((a) => a.kind === 'smoke')) return
  patchSensor('smoke-hall', { status: 'warn' })
  removeAlarm('smoke')
  logEvent('smoke', 'warn', `Тревога по дыму подтверждена: ${who}`)
  botSay('Тревога подтверждена, повторять сообщения не буду. При пожаре звоните 101 или 112.')
  later(15_000, () => {
    if (get().sensors.find((s) => s.id === 'smoke-hall')?.status !== 'warn') return
    patchSensor('smoke-hall', { status: 'ok' })
    logEvent('smoke', 'ok', 'Прихожая: дыма больше нет')
  })
}

export function confirmGas(who = 'Сергей') {
  if (!get().alarms.some((a) => a.kind === 'gas')) return
  patchSensor('gas-kitchen', { status: 'warn' })
  removeAlarm('gas')
  logEvent('gas', 'warn', `Тревога по газу подтверждена: ${who}`)
  botSay('Тревога подтверждена. Клапан закрыл сигнализатор, вернуть подачу газа может только специалист газовой службы.')
}

export function callUk() {
  logEvent('system', 'ok', 'Звонок в управляющую компанию')
  toast('Звонок в УК (имитация)', 'info')
}

// ---------- Отопление ----------

export function setTarget(room: HeatedRoom, value: number, onDone?: () => void) {
  command(`target-${room}`, () => {
    set((s) => ({ thermostats: { ...s.thermostats, [room]: { base: value, reduced: false } } }))
    logEvent('heating', 'ok', `${ROOMS[room]}: целевая температура ${value} °C`)
    onDone?.()
  })
}

const setBases = (living: number, bedroom: number) =>
  set((s) => ({
    thermostats: {
      living: { ...s.thermostats.living, base: living },
      bedroom: { ...s.thermostats.bedroom, base: bedroom },
    },
  }))

export function saveSchedule(schedule: Schedule) {
  command('schedule', () => {
    set({ schedule })
    const { mode } = get()
    if (mode === 'home') setBases(schedule.day, schedule.day)
    if (mode === 'night') setBases(schedule.night, schedule.night)
    logEvent('heating', 'ok', `Расписание: днём ${schedule.day} °C, ночью ${schedule.night} °C`)
  })
}

export const MODE_NAMES: Record<Mode, string> = { home: 'Дома', away: 'Уехал', night: 'Ночь' }

export function setMode(mode: Mode) {
  if (get().mode === mode) return
  command('mode', () => {
    const { schedule } = get()
    const awayRule = ruleOn('away')
    set({ mode, guard: mode === 'away' && awayRule })
    if (mode === 'home') setBases(schedule.day, schedule.day)
    if (mode === 'night') setBases(schedule.night, schedule.night)
    if (mode === 'away' && awayRule) setBases(18, 18)
    const extra = mode === 'away' && awayRule ? ': 18 °C, охрана включена' : ''
    logEvent('mode', 'ok', `Режим «${MODE_NAMES[mode]}»${extra}`)
    if (mode === 'away') runCustomRules('away')
  })
}

// ---------- Счётчики, правила, семья, УК ----------

export function sendMeters() {
  command(
    'meters',
    () => {
      set({ metersSentAt: Date.now() })
      logEvent('meter', 'ok', 'Показания переданы в управляющую компанию')
    },
    'Показания переданы',
  )
}

export function toggleRule(id: string) {
  command(`rule-${id}`, () => {
    set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)) }))
    const rule = get().rules.find((r) => r.id === id)
    if (rule) logEvent('system', rule.enabled ? 'ok' : 'warn', `Правило «${rule.title}» ${rule.enabled ? 'включено' : 'выключено'}`)
  })
}

export function addRule(rule: Omit<Rule, 'id' | 'enabled'>) {
  command('new-rule', () => {
    set((s) => ({ rules: [...s.rules, { ...rule, id: `custom-${newId()}`, enabled: true }] }))
    logEvent('system', 'ok', `Создано правило «${rule.title}»`)
  })
}

export function removeRule(id: string) {
  set((s) => ({ rules: s.rules.filter((r) => r.id !== id) }))
  toast('Правило удалено')
}

/** Правила из конструктора срабатывают вместе со сценариями демо-панели. */
export function runCustomRules(trigger: Rule['trigger']) {
  get()
    .rules.filter((r) => r.enabled && r.customAction && r.trigger === trigger)
    .forEach((rule) => {
      logEvent('system', 'ok', `Сработало правило «${rule.title}»`)
      if (rule.customAction === 'notify') botSay(`Сработало правило «${rule.title}».`)
      if (rule.customAction === 'siren') {
        set({ siren: true })
      }
      if (rule.customAction === 'closeValve') autoCloseValve(() => logEvent('valve', 'ok', 'Кран закрыт по правилу'))
      if (rule.customAction === 'lowerHeat') setBases(18, 18)
    })
}

export function addMember(name: string, role: Role) {
  command('member', () => {
    set((s) => ({ members: [...s.members, { id: newId(), name, role }] }))
    logEvent('system', 'ok', `Добавлен участник: ${name}`)
  })
}

export function createTicket() {
  command('ticket', () => {
    set((s) => ({ tickets: [{ id: 1042 + s.tickets.length, at: Date.now(), closed: false }, ...s.tickets] }))
  }, 'Заявка создана')
}

export function closeTicket(id: number) {
  command('ticket', () => {
    set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, closed: true } : t)) }))
  }, 'Заявка закрыта')
}

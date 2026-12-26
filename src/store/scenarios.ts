import type { Alarm } from '../types'
import { autoCloseValve, runCustomRules } from './actions'
import { botSay, flushBotQueue, logEvent, toast } from './notify'
import { clearTimers, later } from './timers'
import { createInitialState, get, getSensor, patchSensor, ruleOn, set } from './useHome'

const hasAlarm = (kind: Alarm['kind']) => get().alarms.some((a) => a.kind === kind)

function raise(alarm: Omit<Alarm, 'at' | 'hidden'>) {
  set((s) => ({ alarms: [...s.alarms.filter((a) => a.kind !== alarm.kind), { ...alarm, at: Date.now(), hidden: false }] }))
}

function alreadyRunning() {
  toast('Этот сценарий уже идёт', 'info')
}

const localNote = () => (get().online ? undefined : 'Сработала локальная защита')

export function leakScenario() {
  if (getSensor('leak-bath').status === 'alarm') return alreadyRunning()
  const automatic = ruleOn('leak')
  patchSensor('leak-bath', { status: 'alarm' })
  logEvent('leak', 'alarm', 'Протечка: ванная')

  if (!automatic) {
    later(1000, () => {
      raise({
        kind: 'leak',
        title: 'Протечка: Ванная',
        text: 'Автоматическое закрытие отключено в сценариях. Закройте кран сейчас.',
        note: localNote(),
      })
      botSay('🚨 Протечка: Ванная. Автоматическое закрытие отключено, вода не перекрыта!', [
        { label: 'Закрыть кран', action: 'closeValve' },
        { label: 'Ложная тревога', action: 'falseLeak' },
        { label: 'Позвонить в УК', action: 'callUk' },
      ])
      runCustomRules('leak')
    })
    return
  }

  set({ siren: true })
  later(1000, () =>
    autoCloseValve(() => {
      const note = localNote()
      set((s) => ({ prevented: s.prevented + 1 }))
      logEvent('valve', 'ok', `Кран закрыт автоматически${note ? '. Сработала локальная защита' : ''}`)
      raise({ kind: 'leak', title: 'Протечка: Ванная', text: 'Вода перекрыта автоматически.', note })
      botSay(`🚨 Протечка: Ванная. Вода перекрыта автоматически.${note ? ' Сработала локальная защита.' : ''}`, [
        { label: 'Открыть кран', action: 'askOpenValve' },
        { label: 'Ложная тревога', action: 'falseLeak' },
        { label: 'Позвонить в УК', action: 'callUk' },
      ])
      runCustomRules('leak')
    }),
  )
}

export function smokeScenario() {
  if (getSensor('smoke-hall').status === 'alarm') return alreadyRunning()
  patchSensor('smoke-hall', { status: 'alarm' })
  set({ siren: true })
  logEvent('smoke', 'alarm', 'Дым: прихожая. Сирена включена')

  const text = 'Проверьте квартиру. При пожаре выйдите и звоните 101 или 112.'
  const send = (repeat: boolean) =>
    botSay(`🔥 ${repeat ? 'Повтор. ' : ''}Дым: Прихожая. ${text}`, [
      { label: 'Подтвердить', action: 'confirmSmoke' },
      { label: 'Ложная тревога', action: 'falseSmoke' },
    ])
  later(1000, () => {
    raise({ kind: 'smoke', title: 'Дым: Прихожая', text, note: localNote() })
    send(false)
    runCustomRules('smoke')
  })
  // Повторяем, пока житель не ответит (в демо не больше трёх раз).
  const repeat = (left: number) =>
    later(15_000, () => {
      if (!left || !hasAlarm('smoke')) return
      send(true)
      repeat(left - 1)
    })
  repeat(3)
}

export function gasScenario() {
  if (getSensor('gas-kitchen').status === 'alarm') return alreadyRunning()
  patchSensor('gas-kitchen', { status: 'alarm', gasValve: 'closed' })
  logEvent('gas', 'alarm', 'Утечка газа: кухня. Клапан закрыл сертифицированный сигнализатор')

  const text =
    'Не включайте и не выключайте свет, не пользуйтесь огнём. Откройте окна, выйдите из квартиры и звоните 104 или 112.'
  later(1000, () => {
    raise({ kind: 'gas', title: 'Утечка газа: Кухня', text, note: localNote() })
    botSay(`⚠️ Утечка газа: Кухня. ${text}`, [{ label: 'Подтвердить', action: 'confirmGas' }])
    runCustomRules('gas')
  })
}

export function windowScenario() {
  if (getSensor('window-bedroom').open) {
    patchSensor('window-bedroom', { open: false, status: 'ok' })
    later(1200, () => {
      const wasReduced = get().thermostats.bedroom.reduced
      set((s) => ({ thermostats: { ...s.thermostats, bedroom: { ...s.thermostats.bedroom, reduced: false } } }))
      logEvent('window', 'ok', `Окно в спальне закрыто${wasReduced ? ', нагрев восстановлен' : ''}`)
      toast('Окно закрыто', 'info')
    })
    return
  }
  patchSensor('window-bedroom', { open: true, status: 'warn' })
  later(1200, () => {
    if (!getSensor('window-bedroom').open) return
    if (ruleOn('window')) {
      set((s) => ({ thermostats: { ...s.thermostats, bedroom: { ...s.thermostats.bedroom, reduced: true } } }))
      logEvent('window', 'warn', 'Окно в спальне открыто — нагрев снижен')
      botSay('🪟 Окно в спальне открыто — нагрев снижен.')
      toast('Окно в спальне открыто — нагрев снижен', 'info')
    } else {
      logEvent('window', 'warn', 'Окно в спальне открыто')
      toast('Окно в спальне открыто', 'info')
    }
    if (get().guard) botSay('🛡️ Режим «Уехал»: в спальне открылось окно. Проверьте квартиру.')
    runCustomRules('window')
  })
}

export function internetScenario() {
  if (get().online) {
    set({ online: false })
    logEvent('system', 'warn', 'Облако недоступно. Локальная защита активна')
    toast('Интернет отключён, защита работает', 'info')
  } else {
    set({ online: true })
    logEvent('system', 'ok', 'Связь с облаком восстановлена')
    flushBotQueue()
    toast('Связь с облаком восстановлена')
  }
}

export function sensorLostScenario() {
  const sensor = getSensor('leak-bath')
  if (sensor.status === 'alarm') return alreadyRunning()
  if (sensor.status === 'offline') {
    patchSensor('leak-bath', { status: 'ok' })
    logEvent('leak', 'ok', 'Датчик в ванной снова на связи')
    return
  }
  patchSensor('leak-bath', { status: 'offline', updatedAt: Date.now() - 2 * 3_600_000 - 60_000 })
  if (ruleOn('offline')) {
    logEvent('leak', 'offline', 'Датчик в ванной не отвечает больше 2 часов')
    botSay('📡 Датчик в ванной не отвечает больше 2 часов.')
  }
  runCustomRules('offline')
}

export function resetAll() {
  clearTimers()
  set(createInitialState(), true)
  toast('Демо сброшено', 'info')
}

import { ROOMS } from '../data/apartment'
import { sum, THIS_MONTH } from '../data/history'
import type { BotAction, BotMessage, HeatedRoom } from '../types'
import { num } from '../utils/format'
import * as actions from './actions'
import { botSay, newId } from './notify'
import { later } from './timers'
import { get, overallStatus, set, targetOf } from './useHome'

export const QUICK_COMMANDS = ['/status', '22° в спальне', 'расход за месяц']

const OFFLINE_REPLY =
  'Облако не получает данные от хаба: в квартире нет интернета. Локальная защита продолжает работать.'

/** Ответ самого бота: он живёт в облаке и отвечает даже без связи с квартирой. */
function reply(text: string, buttons?: BotMessage['buttons']) {
  set((s) => ({
    botTyping: false,
    messages: [...s.messages, { id: newId(), from: 'bot', text, at: Date.now(), buttons }],
  }))
}

function statusText() {
  const { sensors, valve, siren, guard, mode } = get()
  const icon = { ok: '🟢', warn: '🟡', alarm: '🔴', offline: '⚪' }
  const overall = overallStatus(sensors)
  const title = {
    ok: 'Все системы в норме',
    warn: 'Есть предупреждение',
    alarm: 'Тревога!',
    offline: 'Один из датчиков не на связи',
  }[overall]
  const problems = sensors.filter((s) => s.status !== 'ok').map((s) => `${icon[s.status]} ${s.name}`)
  const climate = sensors
    .filter((s) => s.type === 'climate')
    .map((s) => `${ROOMS[s.room]}: ${num(s.temp!, 1)} °C, ${Math.round(s.humidity!)}%`)
  const low = sensors.filter((s) => s.battery !== null && s.battery < 20).map((s) => `🔋 ${s.name}: ${s.battery}%`)
  return [
    `${icon[overall]} ${title}`,
    ...problems,
    `Кран: ${valve.state === 'open' || valve.state === 'closing' ? 'открыт' : 'закрыт'}`,
    ...climate,
    `Режим: ${actions.MODE_NAMES[mode]}${guard ? ', охрана включена' : ''}`,
    ...(siren ? ['Сирена включена'] : []),
    ...low,
  ].join('\n')
}

function answer(raw: string) {
  const text = raw.toLowerCase().replace(/ё/g, 'е')
  if (!get().online) return reply(OFFLINE_REPLY)
  if (text.includes('status') || text.includes('статус')) return reply(statusText())

  const temp = text.match(/(\d{1,2})\s*(?:°|градус\S*)?\s*c?\s*(?:в|во|на)?\s*(спальн|гостин|кухн)/)
  if (temp) {
    const value = Number(temp[1])
    if (temp[2] === 'кухн') return reply('На кухне нет термоголовки, могу менять температуру в спальне и гостиной.')
    if (value < 16 || value > 26) return reply('Могу поставить от 16 до 26 °C.')
    const room: HeatedRoom = temp[2] === 'спальн' ? 'bedroom' : 'living'
    if (get().pending[`target-${room}`]) return reply('Предыдущая команда ещё выполняется, повторите через пару секунд.')
    if (targetOf(get().thermostats[room]) === value) return reply(`${ROOMS[room]}: уже установлено ${value} °C.`)
    actions.setTarget(room, value, () => reply(`Готово. ${ROOMS[room]}: ${value} °C.`))
    return reply('Передаю команду термоголовке…')
  }

  if (text.includes('расход')) {
    const cold = sum(THIS_MONTH, 'cold') / 1000
    const hot = sum(THIS_MONTH, 'hot') / 1000
    return reply(
      `📊 Расход за 30 дней:\nХолодная вода: ${num(cold, 1)} м³\nГорячая вода: ${num(hot, 1)} м³\nЭлектричество: ${num(sum(THIS_MONTH, 'power'), 0)} кВт·ч`,
    )
  }
  return reply('Я понимаю команды: /status, «22° в спальне», «расход за месяц».')
}

export function sendToBot(text: string) {
  const clean = text.trim()
  if (!clean) return
  set((s) => ({
    botTyping: true,
    messages: [...s.messages, { id: newId(), from: 'user', text: clean, at: Date.now() }],
  }))
  later(800, () => answer(clean))
}

export function pressBotButton(messageId: number, label: string, action: BotAction) {
  if (!get().online) return reply(OFFLINE_REPLY)
  // «Позвонить» не закрывает вопрос: остальные кнопки ещё нужны.
  if (action !== 'callUk') {
    set((s) => ({ messages: s.messages.map((m) => (m.id === messageId ? { ...m, answered: label } : m)) }))
  }
  const { valve, alarms } = get()
  const active = (kind: string) => alarms.some((a) => a.kind === kind)

  switch (action) {
    case 'askOpenValve':
      if (valve.state === 'open') return reply('Кран уже открыт.')
      return reply('Открыть кран? Сначала убедитесь, что протечка устранена.', [
        { label: 'Да, открыть', action: 'openValve' },
        { label: 'Отмена', action: 'cancel' },
      ])
    case 'openValve':
      if (valve.state === 'open') return reply('Кран уже открыт.')
      if (valve.state !== 'closed' || valve.checking) return reply('Кран сейчас занят, повторите через пару секунд.')
      actions.openValve('Сергей через бота', () => botSay('✅ Кран открыт, подача воды восстановлена.'))
      return
    case 'closeValve':
      if (valve.state === 'closed') return reply('Кран уже закрыт.')
      actions.closeValve('Сергей через бота')
      return reply('Закрываю кран.')
    case 'cancel':
      return reply('Хорошо, кран остаётся закрытым.')
    case 'callUk':
      actions.callUk()
      return reply('📞 Соединяю с управляющей компанией (имитация).')
    case 'falseLeak':
      return active('leak') ? actions.falseLeak() : reply('Эта тревога уже закрыта.')
    case 'falseSmoke':
      return active('smoke') ? actions.falseSmoke() : reply('Эта тревога уже закрыта.')
    case 'confirmSmoke':
      return active('smoke') ? actions.confirmSmoke() : reply('Эта тревога уже закрыта.')
    case 'confirmGas':
      return active('gas') ? actions.confirmGas() : reply('Эта тревога уже закрыта.')
  }
}

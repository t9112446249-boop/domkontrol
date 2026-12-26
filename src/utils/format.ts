import type { Sensor } from '../types'

export const num = (n: number, digits = 0) =>
  n.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const time = (at: number) => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

export const dateTime = (at: number) =>
  new Date(at).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/** Время события: сегодня — часы, раньше — дата. */
export function eventTime(at: number) {
  if (new Date(at).toDateString() === new Date().toDateString()) return time(at)
  return new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '')
}

export function ago(at: number, now: number) {
  const sec = Math.max(0, Math.round((now - at) / 1000))
  if (sec < 3) return 'только что'
  if (sec < 60) return `${sec} с назад`
  if (sec < 3600) return `${Math.floor(sec / 60)} мин назад`
  return `${Math.floor(sec / 3600)} ч назад`
}

export function plural(n: number, one: string, few: string, many: string) {
  const d = n % 10
  const h = n % 100
  if (d === 1 && h !== 11) return one
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few
  return many
}

/** Показание датчика одной строкой. */
export function sensorValue(s: Sensor) {
  if (s.status === 'offline') return 'Нет данных'
  switch (s.type) {
    case 'leak':
      return s.status === 'alarm' ? 'Обнаружена вода' : 'Сухо'
    case 'climate':
      return `${num(s.temp!, 1)} °C · ${Math.round(s.humidity!)}%`
    case 'smoke':
      return { ok: 'Дыма нет', warn: 'Тревога подтверждена', alarm: 'Обнаружен дым' }[s.status]
    case 'gas':
      return `${s.status === 'alarm' ? 'Утечка газа' : s.status === 'warn' ? 'Нужна проверка' : 'Газа нет'} · клапан ${s.gasValve === 'open' ? 'открыт' : 'закрыт'}`
    case 'window':
      return s.open ? 'Открыто' : 'Закрыто'
    case 'meter':
      return `${num(s.reading!, s.unit === 'м³' ? 3 : 1)} ${s.unit}`
  }
}

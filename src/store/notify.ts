import type { BotButton, BotMessage, HomeEvent, Status, Toast } from '../types'
import { get, set } from './useHome'

let nextId = 1
export const newId = () => nextId++

export function logEvent(source: HomeEvent['source'], status: Status, text: string) {
  set((s) => ({ events: [{ id: newId(), at: Date.now(), source, status, text }, ...s.events].slice(0, 80) }))
}

export function toast(text: string, tone: Toast['tone'] = 'success') {
  const id = newId()
  set((s) => ({ toasts: [...s.toasts, { id, text, tone }].slice(-3) }))
  window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
}

/** Сообщение от системы. Без интернета ждёт в очереди: Telegram недоступен. */
export function botSay(text: string, buttons?: BotButton[]) {
  const message: BotMessage = { id: newId(), from: 'bot', text, at: Date.now(), buttons }
  if (get().online) set((s) => ({ messages: [...s.messages, message], botUnread: s.botUnread + 1 }))
  else set((s) => ({ botQueue: [...s.botQueue, message] }))
}

export function flushBotQueue() {
  const { botQueue } = get()
  if (!botQueue.length) return
  set((s) => ({
    botQueue: [],
    botUnread: s.botUnread + botQueue.length,
    messages: [
      ...s.messages,
      { id: newId(), from: 'bot', at: Date.now(), text: 'Связь восстановлена. Пока интернета не было, произошло следующее:' },
      ...botQueue,
    ],
  }))
}

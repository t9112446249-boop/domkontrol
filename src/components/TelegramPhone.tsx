import { SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { pressBotButton, QUICK_COMMANDS, sendToBot } from '../store/bot'
import { useHome } from '../store/useHome'
import type { BotMessage } from '../types'
import { time } from '../utils/format'

function Message({ message }: { message: BotMessage }) {
  const mine = message.from === 'user'
  return (
    <div className={`flex animate-pop flex-col gap-1 ${mine ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-[88%] rounded-xl px-3 py-2 text-sm text-ink ${mine ? 'rounded-br-sm bg-[#e2fbca]' : 'rounded-bl-sm bg-white'}`}>
        <p className="break-words whitespace-pre-line">{message.text}</p>
        <p className="mt-0.5 text-right text-[11px] text-slate-500">{time(message.at)}</p>
      </div>
      {message.buttons && !message.answered && (
        <div className="grid w-[88%] gap-1">
          {message.buttons.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => pressBotButton(message.id, b.label, b.action)}
              className="min-h-10 rounded-lg bg-[#4a6f8c] px-3 text-sm font-medium text-white transition-colors hover:bg-[#3d5e78]"
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
      {message.answered && <p className="rounded-full bg-[#4a6f8c] px-2.5 py-1 text-xs font-medium text-white">Выбрано: {message.answered}</p>}
    </div>
  )
}

/** Экран телефона с чатом «ДомКонтроль бот». */
export function TelegramPhone() {
  const messages = useHome((s) => s.messages)
  const typing = useHome((s) => s.botTyping)
  const queued = useHome((s) => s.botQueue.length)
  const [text, setText] = useState('')
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing, queued])

  return (
    <div className="mx-auto flex h-full max-w-sm flex-col overflow-hidden rounded-[2rem] border-[7px] border-ink bg-[#c9dbe6] shadow-card">
      <div className="flex items-center gap-3 bg-[#40698a] px-4 py-3 text-white">
        <span className="grid size-10 place-items-center rounded-full bg-accent font-semibold">ДК</span>
        <div>
          <p className="text-sm font-semibold">ДомКонтроль бот</p>
          <p className="text-xs text-white/90">{typing ? 'печатает…' : 'бот'}</p>
        </div>
      </div>
      <div ref={list} role="log" aria-label="Сообщения бота" className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3">
        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}
        {queued > 0 && (
          <p className="self-center rounded-xl bg-[#4a6f8c] px-3 py-1.5 text-center text-xs text-white">
            Нет интернета в квартире. Сообщений в очереди: {queued}
          </p>
        )}
      </div>
      <div className="bg-white p-2.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => sendToBot(c)}
              className="min-h-8 rounded-full bg-accent-soft px-2.5 text-xs font-medium text-accent hover:bg-blue-100"
            >
              {c}
            </button>
          ))}
        </div>
        <form
          className="flex gap-1.5"
          onSubmit={(e) => {
            e.preventDefault()
            sendToBot(text)
            setText('')
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={200}
            placeholder="Сообщение"
            aria-label="Сообщение боту"
            className="min-w-0 flex-1 rounded-full bg-slate-100 px-4 py-2 text-base xl:text-sm"
          />
          <button type="submit" aria-label="Отправить" className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white hover:bg-accent-dark">
            <SendHorizontal size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}

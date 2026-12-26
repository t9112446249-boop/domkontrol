import { TelegramPhone } from '../components/TelegramPhone'

export function BotPage() {
  return (
    <div className="h-[calc(100dvh-14rem)] min-h-105">
      <h1 className="sr-only">Telegram-бот</h1>
      <TelegramPhone />
    </div>
  )
}

import { CloudOff } from 'lucide-react'
import { useHome } from '../../store/useHome'

export function HubStatus() {
  const online = useHome((s) => s.online)
  if (!online) {
    return (
      <p role="status" className="flex min-w-0 items-center gap-2 rounded-full bg-warn-soft px-3 py-1.5 text-xs font-semibold text-warn">
        <CloudOff size={16} className="shrink-0" aria-hidden />
        <span>
          Облако недоступно<span className="hidden sm:inline"> · локальная защита активна</span>
        </span>
      </p>
    )
  }
  return (
    <p role="status" className="flex min-w-0 items-center gap-2 rounded-full bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok">
      <span className="relative flex size-2 shrink-0">
        <span className="absolute inset-0 animate-ring rounded-full bg-green-600" />
        <span className="relative size-2 rounded-full bg-green-600" />
      </span>
      <span>
        Хаб онлайн<span className="hidden sm:inline"> · локальный режим защиты активен</span>
      </span>
    </p>
  )
}

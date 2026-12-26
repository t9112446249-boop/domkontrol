import { CircleCheck, CircleX, Info } from 'lucide-react'
import { useHome } from '../../store/useHome'

const TONES = {
  success: { icon: CircleCheck, color: 'text-green-400' },
  error: { icon: CircleX, color: 'text-red-400' },
  info: { icon: Info, color: 'text-blue-300' },
}

export function Toasts() {
  const toasts = useHome((s) => s.toasts)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-70 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => {
        const { icon: Icon, color } = TONES[t.tone]
        return (
          <div key={t.id} className="flex animate-pop items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-float">
            <Icon size={18} className={color} aria-hidden />
            {t.text}
          </div>
        )
      })}
    </div>
  )
}

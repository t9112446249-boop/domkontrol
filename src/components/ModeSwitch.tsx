import { DoorClosedLocked, House, LoaderCircle, Moon } from 'lucide-react'
import { useState } from 'react'
import { MODE_NAMES, setMode } from '../store/actions'
import { useHome } from '../store/useHome'
import type { Mode } from '../types'

const MODES = [
  { id: 'home', icon: House },
  { id: 'away', icon: DoorClosedLocked },
  { id: 'night', icon: Moon },
] as const

export function ModeSwitch() {
  const mode = useHome((s) => s.mode)
  const pending = useHome((s) => !!s.pending.mode)
  const [wanted, setWanted] = useState<Mode>(mode)
  return (
    <div role="group" aria-label="Режим квартиры" className="grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1 sm:w-auto">
      {MODES.map(({ id, icon: Icon }) => {
        const loading = pending && wanted === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            disabled={pending}
            onClick={() => {
              setWanted(id)
              setMode(id)
            }}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
              mode === id ? 'bg-white text-accent shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            {loading ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : <Icon size={17} aria-hidden />}
            {MODE_NAMES[id]}
          </button>
        )
      })}
    </div>
  )
}

import {
  AlarmSmoke,
  AppWindow,
  Droplets,
  Flame,
  FlaskConical,
  RotateCcw,
  Unplug,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import * as scenarios from '../store/scenarios'
import { useHome } from '../store/useHome'

/** Плавающая панель сценариев для защиты проекта. */
export function DemoPanel({ besideChat }: { besideChat?: boolean }) {
  const [open, setOpen] = useState(false)
  const online = useHome((s) => s.online)
  const windowOpen = useHome((s) => s.sensors.some((x) => x.id === 'window-bedroom' && x.open))
  const lost = useHome((s) => s.sensors.some((x) => x.id === 'leak-bath' && x.status === 'offline'))

  const items: { label: string; icon: LucideIcon; run: () => void; active?: boolean }[] = [
    { label: 'Протечка в ванной', icon: Droplets, run: scenarios.leakScenario },
    { label: 'Дым в прихожей', icon: AlarmSmoke, run: scenarios.smokeScenario },
    { label: 'Утечка газа на кухне', icon: Flame, run: scenarios.gasScenario },
    {
      label: windowOpen ? 'Закрыть окно в спальне' : 'Окно открыто в спальне',
      icon: AppWindow,
      run: scenarios.windowScenario,
      active: windowOpen,
    },
    {
      label: online ? 'Нет интернета' : 'Вернуть интернет',
      icon: online ? WifiOff : Wifi,
      run: scenarios.internetScenario,
      active: !online,
    },
    {
      label: lost ? 'Вернуть датчик на связь' : 'Датчик не на связи 2 часа',
      icon: Unplug,
      run: scenarios.sensorLostScenario,
      active: lost,
    },
  ]

  return (
    <div className={`fixed right-4 bottom-18 z-60 lg:bottom-5 ${besideChat ? 'xl:right-84' : ''}`}>
      {open && (
        <div className="absolute right-0 bottom-14 w-72 animate-pop rounded-xl border border-line bg-white p-3 shadow-float">
          <h2 className="px-2 pt-1 pb-2 text-sm font-semibold">Сценарии для показа</h2>
          <div className="grid gap-1">
            {items.map(({ label, icon: Icon, run, active }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  run()
                  setOpen(false)
                }}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                  active ? 'bg-accent-soft text-accent' : 'hover:bg-slate-100'
                }`}
              >
                <Icon size={19} className="shrink-0 text-accent" aria-hidden />
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                scenarios.resetAll()
                setOpen(false)
              }}
              className="mt-1 flex min-h-11 items-center gap-3 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-slate-100"
            >
              <RotateCcw size={19} className="text-muted" aria-hidden />
              Сбросить всё
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-float transition-colors hover:bg-slate-700"
      >
        {open ? <X size={19} aria-hidden /> : <FlaskConical size={19} aria-hidden />}
        Демо
      </button>
    </div>
  )
}

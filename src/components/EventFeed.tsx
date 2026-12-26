import type { HomeEvent, Status } from '../types'
import { eventTime } from '../utils/format'
import { SOURCE_ICONS } from './sensorIcons'

const TONE: Record<Status, string> = {
  ok: 'bg-slate-100 text-slate-600',
  warn: 'bg-warn-soft text-warn',
  alarm: 'bg-alarm-soft text-alarm',
  offline: 'bg-offline-soft text-offline',
}

export function EventFeed({ events }: { events: HomeEvent[] }) {
  if (!events.length) return <p className="text-sm text-muted">Событий пока нет.</p>
  return (
    <ul className="space-y-3.5">
      {events.map((e) => {
        const Icon = SOURCE_ICONS[e.source]
        return (
          <li key={e.id} className="flex animate-pop items-start gap-3 text-sm">
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${TONE[e.status]}`}>
              <Icon size={16} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 pt-1.5 leading-snug">{e.text}</span>
            <time className="shrink-0 pt-1.5 text-xs leading-snug text-muted">{eventTime(e.at)}</time>
          </li>
        )
      })}
    </ul>
  )
}

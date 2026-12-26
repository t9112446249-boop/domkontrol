import { CircleCheck, OctagonAlert, TriangleAlert, WifiOff } from 'lucide-react'
import type { Status } from '../../types'

export const STATUS = {
  ok: { label: 'Норма', icon: CircleCheck, chip: 'bg-ok-soft text-ok', fill: '#16a34a' },
  warn: { label: 'Внимание', icon: TriangleAlert, chip: 'bg-warn-soft text-warn', fill: '#ca8a04' },
  alarm: { label: 'Тревога', icon: OctagonAlert, chip: 'bg-alarm-soft text-alarm', fill: '#dc2626' },
  offline: { label: 'Нет связи', icon: WifiOff, chip: 'bg-offline-soft text-offline', fill: '#64748b' },
} as const

export function StatusBadge({ status, label }: { status: Status; label?: string }) {
  const { icon: Icon, chip, label: name } = STATUS[status]
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${chip}`}>
      <Icon size={14} aria-hidden />
      {label ?? name}
    </span>
  )
}

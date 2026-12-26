import { Link } from 'react-router-dom'
import { ROOMS } from '../data/apartment'
import { useHome } from '../store/useHome'
import type { SensorType } from '../types'
import { ago, sensorValue } from '../utils/format'
import { useNow } from '../utils/useNow'
import { Modal } from './ui/Modal'
import { StatusBadge } from './ui/Status'

const SECTION: Record<SensorType, { to: string; label: string }> = {
  leak: { to: '/app/leak', label: 'Открыть «Протечку»' },
  climate: { to: '/app/heating', label: 'Открыть «Отопление»' },
  smoke: { to: '/app/safety', label: 'Открыть «Дым и газ»' },
  gas: { to: '/app/safety', label: 'Открыть «Дым и газ»' },
  window: { to: '/app/heating', label: 'Открыть «Отопление»' },
  meter: { to: '/app/meters', label: 'Открыть «Счётчики»' },
}

export function SensorModal({ id, onClose }: { id: string; onClose: () => void }) {
  const sensor = useHome((s) => s.sensors.find((x) => x.id === id))
  const now = useNow()
  if (!sensor) return null
  const rows = [
    ['Комната', ROOMS[sensor.room]],
    ['Показание', sensorValue(sensor)],
    ['Питание', sensor.battery === null ? 'От сети' : `Батарея ${sensor.battery}%${sensor.battery < 20 ? ', пора заменить' : ''}`],
    ['Последнее обновление', ago(sensor.updatedAt, now)],
  ]
  const section = SECTION[sensor.type]
  return (
    <Modal title={sensor.name} onClose={onClose}>
      <StatusBadge status={sensor.status} />
      <dl className="mt-3 divide-y divide-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <Link to={section.to} className="mt-3 inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-accent hover:underline">
        {section.label}
      </Link>
    </Modal>
  )
}

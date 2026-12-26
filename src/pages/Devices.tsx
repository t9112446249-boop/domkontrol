import { BatteryLow, Plug } from 'lucide-react'
import { sensorIcon } from '../components/sensorIcons'
import { Card, PageTitle } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/Status'
import { ROOMS } from '../data/apartment'
import { useHome } from '../store/useHome'
import type { Sensor } from '../types'
import { ago, sensorValue } from '../utils/format'
import { useNow } from '../utils/useNow'

function Battery({ level }: { level: number | null }) {
  if (level === null) {
    return (
      <span className="flex items-center gap-2 text-muted">
        <Plug size={16} aria-hidden /> Сеть
      </span>
    )
  }
  const low = level < 20
  return (
    <span className={`flex items-center gap-2 tabular-nums ${low ? 'font-semibold text-alarm' : ''}`}>
      <span className={`h-2 w-12 overflow-hidden rounded-full ${low ? 'bg-red-100' : 'bg-slate-200'}`}>
        <span className={`block h-full rounded-full ${low ? 'bg-alarm' : 'bg-green-600'}`} style={{ width: `${level}%` }} />
      </span>
      {level}%
    </span>
  )
}

function Name({ sensor }: { sensor: Sensor }) {
  const Icon = sensorIcon(sensor)
  return (
    <span className="flex items-center gap-2.5 font-medium">
      <Icon size={18} className="shrink-0 text-accent" aria-hidden /> {sensor.name}
    </span>
  )
}

export default function Devices() {
  const sensors = useHome((s) => s.sensors)
  const now = useNow()
  const low = sensors.filter((s) => s.battery !== null && s.battery < 20)
  return (
    <>
      <PageTitle title="Устройства" text={`Датчиков в квартире: ${sensors.length}. Система предупредит о разряде батарейки заранее.`} />
      {low.map((s) => (
        <p key={s.id} role="status" className="mb-4 flex items-center gap-3 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
          <BatteryLow size={21} className="shrink-0" aria-hidden />
          {s.name}: заряд {s.battery}%, замените батарейку.
        </p>
      ))}

      <Card className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-line">
                {['Датчик', 'Комната', 'Показание', 'Статус', 'Заряд', 'Связь'].map((h) => (
                  <th key={h} className="pr-4 pb-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sensors.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4"><Name sensor={s} /></td>
                  <td className="py-3 pr-4">{ROOMS[s.room]}</td>
                  <td className="py-3 pr-4 tabular-nums">{sensorValue(s)}</td>
                  <td className="py-3 pr-4"><StatusBadge status={s.status} /></td>
                  <td className="py-3 pr-4"><Battery level={s.battery} /></td>
                  <td className="py-3 whitespace-nowrap text-muted">{ago(s.updatedAt, now)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ul className="grid gap-3 md:hidden">
        {sensors.map((s) => (
          <li key={s.id} className="rounded-xl border border-line bg-white p-4 text-sm shadow-card">
            <div className="flex items-start justify-between gap-3">
              <Name sensor={s} />
              <StatusBadge status={s.status} />
            </div>
            <p className="mt-2">
              {ROOMS[s.room]}: {sensorValue(s)}
            </p>
            <div className="mt-2 flex justify-between gap-3">
              <Battery level={s.battery} />
              <span className="text-muted">{ago(s.updatedAt, now)}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

import { EventFeed } from '../components/EventFeed'
import { ValveCard } from '../components/ValveCard'
import { Card, PageTitle } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/Status'
import { useHome } from '../store/useHome'
import { ago, sensorValue } from '../utils/format'
import { useNow } from '../utils/useNow'

export default function Leak() {
  const sensors = useHome((s) => s.sensors)
  const events = useHome((s) => s.events)
  const now = useNow()
  return (
    <>
      <PageTitle title="Протечка" text="Датчик заметит воду, а хаб сам закроет кран. Правило работает в квартире без интернета." />
      <div className="grid gap-4">
        <ValveCard />
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Card title="Точки контроля">
            <ul className="divide-y divide-line">
              {sensors
                .filter((s) => s.type === 'leak')
                .map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium">{s.name.replace('Протечка: ', '').replace(/^./, (c) => c.toUpperCase())}</p>
                      <p className="text-sm text-muted">
                        {sensorValue(s)}, {ago(s.updatedAt, now)}
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </li>
                ))}
            </ul>
          </Card>
          <Card title="История">
            <EventFeed events={events.filter((e) => e.source === 'leak' || e.source === 'valve').slice(0, 6)} />
          </Card>
        </div>
      </div>
    </>
  )
}

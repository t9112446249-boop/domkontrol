import { BatteryLow, Cylinder, Droplets, OctagonAlert, ShieldCheck, Thermometer, TriangleAlert, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EventFeed } from '../components/EventFeed'
import { FloorPlan } from '../components/FloorPlan'
import { ModeSwitch } from '../components/ModeSwitch'
import { SensorModal } from '../components/SensorModal'
import { Card } from '../components/ui/Card'
import { STATUS } from '../components/ui/Status'
import { averageTemp, overallStatus, useHome } from '../store/useHome'
import { num } from '../utils/format'

const SUMMARY = {
  ok: { icon: ShieldCheck, title: 'Все системы в норме', box: 'bg-ok-soft text-ok' },
  warn: { icon: TriangleAlert, title: 'Нужно ваше внимание', box: 'bg-warn-soft text-warn' },
  alarm: { icon: OctagonAlert, title: 'Тревога', box: 'bg-alarm text-white' },
  offline: { icon: WifiOff, title: 'Датчик не на связи', box: 'bg-offline-soft text-offline' },
}

const VALVE_TEXT = { open: 'Открыт', closed: 'Закрыт', opening: 'Открывается…', closing: 'Закрывается…' }

export function Dashboard() {
  const sensors = useHome((s) => s.sensors)
  const events = useHome((s) => s.events)
  const valve = useHome((s) => s.valve)
  const guard = useHome((s) => s.guard)
  const water = useHome((s) => s.waterToday)
  const [selected, setSelected] = useState<string | null>(null)
  const navigate = useNavigate()

  const overall = overallStatus(sensors)
  const summary = SUMMARY[overall]
  const problems = sensors.filter((s) => s.status !== 'ok')
  const low = sensors.filter((s) => s.battery !== null && s.battery < 20)
  const tile = 'rounded-xl border border-line bg-white p-4 shadow-card transition-colors hover:border-slate-300'

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Добрый день, Сергей</h1>
        <ModeSwitch />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className={`col-span-2 rounded-xl p-4 transition-colors md:col-span-4 ${summary.box}`} role="status">
          <div className="flex items-center gap-3">
            <summary.icon size={30} className="shrink-0" aria-hidden />
            <div>
              <p className="text-lg font-semibold">{summary.title}</p>
              <p className="text-sm">
                {problems.length
                  ? problems.map((p) => p.name).join(', ')
                  : guard
                    ? 'Охрана включена, датчики на связи'
                    : `На связи все датчики: ${sensors.length}`}
              </p>
            </div>
          </div>
        </div>
        <Link to="/app/leak" className={tile}>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Cylinder size={17} aria-hidden /> Кран
          </p>
          <p className="mt-1.5 text-xl font-bold">{VALVE_TEXT[valve.state]}</p>
        </Link>
        <Link to="/app/heating" className={tile}>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Thermometer size={17} aria-hidden /> Средняя t°
          </p>
          <p className="mt-1.5 text-xl font-bold">{num(averageTemp(sensors), 1)} °C</p>
        </Link>
        <Link to="/app/meters" className={tile}>
          <p className="flex items-center gap-2 text-sm text-muted">
            <Droplets size={17} aria-hidden /> Вода сегодня
          </p>
          <p className="mt-1.5 text-xl font-bold">{num(water)} л</p>
        </Link>
        <Link to="/app/devices" className={tile}>
          <p className="flex items-center gap-2 text-sm text-muted">
            <BatteryLow size={17} aria-hidden /> Батарейки
          </p>
          <p className="mt-1.5 text-xl font-bold">{low.length ? `Заменить: ${low.length}` : 'В порядке'}</p>
        </Link>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.8fr_1fr]">
        <Card title="План квартиры">
          <FloorPlan onSensor={setSelected} onValve={() => navigate('/app/leak')} />
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
            {Object.values(STATUS).map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: s.fill }} />
                {s.label}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Последние события">
          <EventFeed events={events.slice(0, 8)} />
        </Card>
      </div>
      {selected && <SensorModal id={selected} onClose={() => setSelected(null)} />}
    </>
  )
}

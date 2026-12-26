import { AppWindow, Droplet, LoaderCircle, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { AXIS, ChartCard, COLORS, GRID, TOOLTIP } from '../components/charts/ChartCard'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { ROOMS } from '../data/apartment'
import { TEMPS_WEEK } from '../data/history'
import { saveSchedule, setTarget } from '../store/actions'
import { targetOf, useHome } from '../store/useHome'
import type { HeatedRoom, Sensor } from '../types'
import { dateTime, num } from '../utils/format'

const ROOM_LINES = ['living', 'bedroom', 'kitchen'] as const

function RoomCard({ sensor }: { sensor: Sensor }) {
  const room = sensor.room
  const heated = room === 'living' || room === 'bedroom'
  return (
    <Card title={ROOMS[room]}>
      <div className="flex items-end justify-between gap-2">
        <p className="text-4xl font-bold tracking-tight">{num(sensor.temp!, 1)} °C</p>
        <p className="flex items-center gap-1.5 pb-1 text-sm text-muted">
          <Droplet size={16} aria-hidden /> {Math.round(sensor.humidity!)}%
        </p>
      </div>
      {heated ? (
        <TargetSlider room={room} />
      ) : (
        <p className="mt-5 text-sm text-muted">Термоголовки нет, температура только измеряется.</p>
      )}
    </Card>
  )
}

function TargetSlider({ room }: { room: HeatedRoom }) {
  const thermostat = useHome((s) => s.thermostats[room])
  const pending = useHome((s) => !!s.pending[`target-${room}`])
  const target = targetOf(thermostat)
  const [value, setValue] = useState(target)
  useEffect(() => setValue(target), [target])

  const commit = () => value !== target && !pending && setTarget(room, value)

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={`target-${room}`} className="text-muted">
          Целевая температура
        </label>
        <span className="flex items-center gap-2 font-semibold">
          {pending && <LoaderCircle size={16} className="animate-spin text-accent" aria-label="Команда выполняется" />}
          {value} °C
        </span>
      </div>
      <input
        id={`target-${room}`}
        type="range"
        min={16}
        max={26}
        value={value}
        disabled={pending}
        onChange={(e) => setValue(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        className="mt-2 h-8 w-full"
      />
      <div className="flex justify-between text-xs text-muted">
        <span>16 °C</span>
        <span>26 °C</span>
      </div>
      {thermostat.reduced && <p className="mt-2 text-sm font-medium text-warn">Нагрев снижен, было {thermostat.base} °C</p>}
    </div>
  )
}

function ScheduleCard() {
  const schedule = useHome((s) => s.schedule)
  const pending = useHome((s) => !!s.pending.schedule)
  const [draft, setDraft] = useState(schedule)
  useEffect(() => setDraft(schedule), [schedule])

  const rows = [
    { name: 'День', icon: Sun, start: 'dayStart', temp: 'day' },
    { name: 'Ночь', icon: Moon, start: 'nightStart', temp: 'night' },
  ] as const

  return (
    <Card title="Расписание">
      <div className="grid gap-4">
        {rows.map(({ name, icon: Icon, start, temp }) => (
          <div key={name} className="flex flex-wrap items-end gap-3">
            <p className="flex w-20 items-center gap-2 pb-2.5 font-medium">
              <Icon size={18} className="text-accent" aria-hidden /> {name}
            </p>
            <label className="min-w-28 flex-1 text-sm text-muted">
              Начало
              <input type="time" required className="field mt-1" value={draft[start]} onChange={(e) => setDraft({ ...draft, [start]: e.target.value || draft[start] })} />
            </label>
            <label className="min-w-28 flex-1 text-sm text-muted">
              Температура
              <select className="field mt-1" value={draft[temp]} onChange={(e) => setDraft({ ...draft, [temp]: Number(e.target.value) })}>
                {Array.from({ length: 11 }, (_, i) => 16 + i).map((t) => (
                  <option key={t} value={t}>
                    {t} °C
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </div>
      <Button className="mt-5" loading={pending} disabled={JSON.stringify(draft) === JSON.stringify(schedule)} onClick={() => saveSchedule(draft)}>
        Сохранить расписание
      </Button>
    </Card>
  )
}

const dayTicks = TEMPS_WEEK.filter((_, i) => i % 8 === 0).map((p) => p.at)
const shortDay = (at: number) => new Date(at).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' })

export default function Heating() {
  const sensors = useHome((s) => s.sensors)
  const reduced = useHome((s) => s.thermostats.bedroom.reduced)
  return (
    <>
      <PageTitle title="Отопление" text="Термоголовки держат заданную температуру и снижают нагрев ночью, в отъезде и при открытом окне." />
      {reduced && (
        <p role="status" className="mb-4 flex animate-pop items-center gap-3 rounded-xl bg-warn-soft px-4 py-3 font-medium text-warn">
          <AppWindow size={20} className="shrink-0" aria-hidden /> Окно в спальне открыто — нагрев снижен
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
        {sensors.filter((s) => s.type === 'climate').map((s) => (
          <RoomCard key={s.id} sensor={s} />
        ))}
      </div>
      <div className="mt-4 grid items-start gap-4">
        <ChartCard
          title="Температура за неделю, °C"
          legend={ROOM_LINES.map((r) => ({ color: COLORS[r], label: ROOMS[r] }))}
          table={{
            head: ['Время', ...ROOM_LINES.map((r) => ROOMS[r])],
            rows: TEMPS_WEEK.map((p) => [dateTime(p.at), ...ROOM_LINES.map((r) => num(p[r], 1))]),
          }}
        >
          <LineChart data={TEMPS_WEEK} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="at" type="number" domain={['dataMin', 'dataMax']} ticks={dayTicks} tickFormatter={shortDay} {...AXIS} />
            <YAxis domain={[18, 26]} ticks={[18, 20, 22, 24, 26]} {...AXIS} axisLine={false} />
            <Tooltip {...TOOLTIP} labelFormatter={(at) => dateTime(Number(at))} formatter={(v) => `${num(Number(v), 1)} °C`} />
            {ROOM_LINES.map((r) => (
              <Line key={r} dataKey={r} name={ROOMS[r]} stroke={COLORS[r]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} type="monotone" />
            ))}
          </LineChart>
        </ChartCard>
        <ScheduleCard />
      </div>
    </>
  )
}

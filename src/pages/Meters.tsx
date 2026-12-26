import { CircleCheck, Moon, TrendingDown, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { AXIS, ChartCard, COLORS, GRID, TOOLTIP } from '../components/charts/ChartCard'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { LAST_MONTH, sum, THIS_MONTH } from '../data/history'
import { sendMeters } from '../store/actions'
import { useHome } from '../store/useHome'
import { dateTime, num, sensorValue } from '../utils/format'

const COMPARE = [
  { key: 'cold', name: 'Холодная вода', unit: 'м³', div: 1000 },
  { key: 'hot', name: 'Горячая вода', unit: 'м³', div: 1000 },
  { key: 'power', name: 'Электричество', unit: 'кВт·ч', div: 1 },
] as const

export default function Meters() {
  const sensors = useHome((s) => s.sensors)
  const pending = useHome((s) => !!s.pending.meters)
  const sentAt = useHome((s) => s.metersSentAt)

  return (
    <>
      <PageTitle title="Счётчики" text="Расход за 30 дней и сравнение с прошлым месяцем." />
      <div className="grid gap-4 sm:grid-cols-3">
        {COMPARE.map(({ key, name, unit, div }) => {
          const current = sum(THIS_MONTH, key) / div
          const before = sum(LAST_MONTH, key) / div
          const delta = Math.round((current / before - 1) * 100)
          const Trend = delta <= 0 ? TrendingDown : TrendingUp
          return (
            <Card key={key}>
              <p className="text-sm text-muted">{name}</p>
              <p className="mt-1 text-2xl font-bold">
                {num(current, 1)} {unit}
              </p>
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-medium ${delta <= 0 ? 'text-ok' : 'text-warn'}`}>
                <Trend size={17} aria-hidden /> {Math.abs(delta)}% {delta <= 0 ? 'меньше' : 'больше'}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                Прошлый месяц: {num(before, 1)} {unit}
              </p>
            </Card>
          )
        })}
      </div>

      <section className="mt-4 flex items-start gap-3 rounded-xl bg-accent-soft p-5">
        <Moon size={22} className="shrink-0 text-accent" aria-hidden />
        <div>
          <h2 className="font-semibold">ИИ-подсказка</h2>
          <p className="mt-0.5 text-sm">Ночью 02:00–05:00 расход воды 0 л — скрытых утечек нет.</p>
        </div>
      </section>

      <div className="mt-4 grid gap-4">
        <ChartCard
          title="Вода, литров в день"
          legend={[
            { color: COLORS.cold, label: 'Холодная' },
            { color: COLORS.hot, label: 'Горячая' },
          ]}
          table={{ head: ['День', 'Холодная, л', 'Горячая, л'], rows: THIS_MONTH.map((d) => [d.label, d.cold, d.hot]) }}
        >
          <BarChart data={THIS_MONTH} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="25%">
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" minTickGap={24} {...AXIS} />
            <YAxis {...AXIS} axisLine={false} />
            <Tooltip {...TOOLTIP} cursor={{ fill: '#f1f5f9' }} formatter={(v) => `${num(Number(v))} л`} />
            <Bar dataKey="cold" name="Холодная" stackId="w" fill={COLORS.cold} maxBarSize={24} stroke="#fff" strokeWidth={1} />
            <Bar dataKey="hot" name="Горячая" stackId="w" fill={COLORS.hot} maxBarSize={24} radius={[4, 4, 0, 0]} stroke="#fff" strokeWidth={1} />
          </BarChart>
        </ChartCard>
        <ChartCard
          title="Электричество, кВт·ч в день"
          height={220}
          table={{ head: ['День', 'кВт·ч'], rows: THIS_MONTH.map((d) => [d.label, num(d.power, 1)]) }}
        >
          <BarChart data={THIS_MONTH} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="25%">
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" minTickGap={24} {...AXIS} />
            <YAxis {...AXIS} axisLine={false} />
            <Tooltip {...TOOLTIP} cursor={{ fill: '#f1f5f9' }} formatter={(v) => `${num(Number(v), 1)} кВт·ч`} />
            <Bar dataKey="power" name="Электричество" fill={COLORS.power} maxBarSize={24} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>

        <Card title="Текущие показания">
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-3">
            {sensors
              .filter((s) => s.type === 'meter')
              .map((s) => (
                <div key={s.id}>
                  <dt className="text-sm text-muted">{s.name.replace('Счётчик ', '').replace(/^./, (c) => c.toUpperCase())}</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{sensorValue(s)}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Button loading={pending} onClick={sendMeters}>
              Передать показания
            </Button>
            {sentAt && (
              <p className="flex animate-pop items-center gap-2 text-sm font-medium text-ok">
                <CircleCheck size={18} aria-hidden /> Переданы {dateTime(sentAt)}
              </p>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}

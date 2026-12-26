import { PiggyBank, ShieldCheck } from 'lucide-react'
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AXIS, ChartCard, COLORS, GRID, TOOLTIP } from '../components/charts/ChartCard'
import { Card, PageTitle } from '../components/ui/Card'
import { ROOMS } from '../data/apartment'
import { COSTS, HEATING_SAVED, TEMPS_MONTH } from '../data/history'
import { useHome } from '../store/useHome'
import { num, plural } from '../utils/format'

const total = COSTS.reduce((acc, c) => acc + c.value, 0)
const LINES = ['living', 'bedroom', 'kitchen'] as const

/** Средняя температура за каждый из 30 дней. */
const daily = Array.from({ length: 30 }, (_, d) => {
  const points = TEMPS_MONTH.slice(d * 8, d * 8 + 8)
  const mean = (key: (typeof LINES)[number]) => points.reduce((a, p) => a + p[key], 0) / points.length
  return {
    label: new Date(points[4].at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', ''),
    living: mean('living'),
    bedroom: mean('bedroom'),
    kitchen: mean('kitchen'),
  }
})

export default function Analytics() {
  const prevented = useHome((s) => s.prevented)
  return (
    <>
      <PageTitle title="Аналитика" text="Итоги за последние 30 дней. Суммы рассчитаны по примерным тарифам." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="flex items-center gap-2 text-sm text-muted">
            <ShieldCheck size={18} className="text-accent" aria-hidden /> Предотвращено аварий
          </p>
          <p className="mt-2 text-4xl font-bold tracking-tight">{prevented}</p>
          <p className="mt-1 text-sm text-muted">
            {prevented} {plural(prevented, 'протечка остановлена', 'протечки остановлены', 'протечек остановлено')} автоматически
          </p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-sm text-muted">
            <PiggyBank size={18} className="text-accent" aria-hidden /> Сэкономлено на отоплении за месяц
          </p>
          <p className="mt-2 text-4xl font-bold tracking-tight">≈ {num(HEATING_SAVED)} ₽</p>
          <p className="mt-1 text-sm text-muted">Ночной режим и снижение нагрева при открытом окне</p>
        </Card>
      </div>

      <Card title="Расход ресурсов, ₽ за месяц" className="mt-4">
        <div className="grid items-center gap-6 sm:grid-cols-2">
          <div className="relative">
            <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 300, height: 240 }}>
              <PieChart>
                <Pie data={[...COSTS]} dataKey="value" nameKey="name" innerRadius={70} outerRadius={105} stroke="#fff" strokeWidth={2} startAngle={90} endAngle={-270}>
                  {COSTS.map((c) => (
                    <Cell key={c.key} fill={COLORS[c.key]} />
                  ))}
                </Pie>
                <Tooltip {...TOOLTIP} formatter={(v) => `${num(Number(v))} ₽`} />
              </PieChart>
            </ResponsiveContainer>
            <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <span className="text-xl font-bold">{num(total)} ₽</span>
              <span className="text-sm text-muted">всего</span>
            </p>
          </div>
          <ul className="divide-y divide-line">
            {COSTS.map((c) => (
              <li key={c.key} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="size-3 rounded-full" style={{ background: COLORS[c.key] }} />
                <span className="flex-1">{c.name}</span>
                <span className="font-semibold tabular-nums">{num(c.value)} ₽</span>
                <span className="w-10 text-right text-muted tabular-nums">{Math.round((c.value / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <div className="mt-4">
        <ChartCard
          title="Средняя температура по дням, °C"
          legend={LINES.map((r) => ({ color: COLORS[r], label: ROOMS[r] }))}
          table={{ head: ['День', ...LINES.map((r) => ROOMS[r])], rows: daily.map((d) => [d.label, ...LINES.map((r) => num(d[r], 1))]) }}
        >
          <LineChart data={daily} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" minTickGap={24} {...AXIS} />
            <YAxis domain={[18, 26]} ticks={[18, 20, 22, 24, 26]} {...AXIS} axisLine={false} />
            <Tooltip {...TOOLTIP} formatter={(v) => `${num(Number(v), 1)} °C`} />
            {LINES.map((r) => (
              <Line key={r} dataKey={r} name={ROOMS[r]} stroke={COLORS[r]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} type="monotone" />
            ))}
          </LineChart>
        </ChartCard>
      </div>
    </>
  )
}

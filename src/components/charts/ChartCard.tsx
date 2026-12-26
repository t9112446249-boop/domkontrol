import { useState, type ReactElement } from 'react'
import { ResponsiveContainer } from 'recharts'
import { Card } from '../ui/Card'

/** Цвета закреплены за величинами и одинаковы на всех страницах. */
export const COLORS = {
  cold: '#2563eb',
  hot: '#f47230',
  heating: '#00b894',
  power: '#f2a600',
  living: '#2563eb',
  bedroom: '#f47230',
  kitchen: '#00b894',
}

export const AXIS = { tick: { fontSize: 12, fill: '#5b6779' }, tickLine: false, axisLine: { stroke: '#cbd5e1' } } as const
export const GRID = { stroke: '#e6eaf0', vertical: false } as const
export const TOOLTIP = {
  contentStyle: { borderRadius: 10, border: '1px solid #e6eaf0', fontSize: 13, boxShadow: '0 4px 16px rgb(15 23 42 / .1)' },
  itemStyle: { color: '#0f172a', padding: 0 },
  labelStyle: { color: '#5b6779', marginBottom: 4 },
} as const

interface Props {
  title: string
  legend?: { color: string; label: string }[]
  table: { head: string[]; rows: (string | number)[][] }
  height?: number
  children: ReactElement
}

export function ChartCard({ title, legend, table, height = 260, children }: Props) {
  const [asTable, setAsTable] = useState(false)
  return (
    <Card
      title={title}
      aside={
        <button type="button" onClick={() => setAsTable(!asTable)} className="-my-1.5 min-h-9 rounded-lg px-2.5 text-sm font-medium text-accent hover:bg-accent-soft">
          {asTable ? 'График' : 'Таблица'}
        </button>
      }
    >
      {legend && !asTable && (
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: l.color }} />
              {l.label}
            </li>
          ))}
        </ul>
      )}
      {asTable ? (
        <div className="overflow-auto" style={{ maxHeight: height + 30 }}>
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-white text-left text-muted">
              <tr>
                {table.head.map((h) => (
                  <th key={h} className="py-2 pr-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="py-1.5 pr-4">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 600, height }}>
          {children}
        </ResponsiveContainer>
      )}
    </Card>
  )
}

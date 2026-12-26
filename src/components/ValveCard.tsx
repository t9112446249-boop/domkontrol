import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { checkValve, closeValve } from '../store/actions'
import { useHome } from '../store/useHome'
import { dateTime } from '../utils/format'
import { ConfirmOpenValve } from './ConfirmOpenValve'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

function ValveGraphic({ closed, checking }: { closed: boolean; checking: boolean }) {
  return (
    <svg viewBox="0 0 240 120" className="h-auto w-full max-w-sm" aria-hidden>
      <rect x="0" y="46" width="240" height="28" fill="#e2e8f0" />
      <path d="M0 60h120" stroke="#3b82f6" strokeWidth="14" />
      <path d="M0 60h120" stroke="#93c5fd" strokeWidth="5" className={closed ? '' : 'pipe-flow'} />
      <g style={{ opacity: closed ? 0 : 1, transition: 'opacity 1s' }}>
        <path d="M120 60h120" stroke="#3b82f6" strokeWidth="14" />
        <path d="M120 60h120" stroke="#93c5fd" strokeWidth="5" className="pipe-flow" />
      </g>
      <rect x="84" y="36" width="72" height="48" rx="10" fill="#334155" />
      <circle cx="120" cy="60" r="19" fill="#f8fafc" />
      <g className="valve-handle" style={{ transform: `rotate(${closed ? 90 : checking ? 45 : 0}deg)` }}>
        <rect x="76" y="53" width="88" height="14" rx="7" fill={closed ? '#dc2626' : '#2563eb'} style={{ transition: 'fill 1s' }} />
      </g>
    </svg>
  )
}

const TITLES = { open: 'Кран открыт', closed: 'Кран закрыт', opening: 'Кран открывается…', closing: 'Кран закрывается…' }

export function ValveCard() {
  const valve = useHome((s) => s.valve)
  const [confirm, setConfirm] = useState(false)
  const busy = valve.checking || valve.state === 'opening' || valve.state === 'closing'
  const closed = valve.state === 'closed' || valve.state === 'closing'

  return (
    <Card title="Кран на вводе воды">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <ValveGraphic closed={closed} checking={valve.checking} />
        <div>
          <p className="text-2xl font-bold" aria-live="polite">
            {valve.checking ? 'Проверяю кран…' : TITLES[valve.state]}
          </p>
          <p className="mt-1 text-sm text-muted">
            {closed ? (valve.auto ? 'Закрыт автоматикой хаба, вода не поступает.' : 'Вода в квартиру не поступает.') : 'Вода поступает в квартиру.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="danger" loading={valve.state === 'closing'} disabled={busy || closed} onClick={() => closeValve()}>
              Закрыть
            </Button>
            <Button loading={valve.state === 'opening'} disabled={busy || !closed} onClick={() => setConfirm(true)}>
              Открыть
            </Button>
            <Button variant="secondary" loading={valve.checking} disabled={busy} onClick={checkValve}>
              Проверить кран
            </Button>
          </div>
          {valve.checkResult && (
            <p className="mt-4 flex animate-pop items-center gap-2 text-sm font-semibold text-ok">
              <CircleCheck size={18} aria-hidden /> {valve.checkResult}
            </p>
          )}
          <p className="mt-3 text-sm text-muted">Последняя проверка: {dateTime(valve.lastCheck)}</p>
        </div>
      </div>
      {confirm && <ConfirmOpenValve onClose={() => setConfirm(false)} />}
    </Card>
  )
}

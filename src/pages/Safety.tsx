import { AlarmSmoke, Flame, Info } from 'lucide-react'
import { EventFeed } from '../components/EventFeed'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { StatusBadge } from '../components/ui/Status'
import { confirmGas, confirmSmoke, falseSmoke } from '../store/actions'
import { useHome } from '../store/useHome'
import type { Sensor } from '../types'
import { ago } from '../utils/format'
import { useNow } from '../utils/useNow'

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted">{name}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}

export default function Safety() {
  const sensors = useHome((s) => s.sensors)
  const events = useHome((s) => s.events)
  const alarms = useHome((s) => s.alarms)
  const siren = useHome((s) => s.siren)
  const now = useNow()
  const find = (id: string) => sensors.find((s) => s.id === id) as Sensor
  const smoke = find('smoke-hall')
  const gas = find('gas-kitchen')
  const smokeAlarm = alarms.some((a) => a.kind === 'smoke')
  const gasAlarm = alarms.some((a) => a.kind === 'gas')

  return (
    <>
      <PageTitle title="Дым и газ" text="При дыме включается сирена, а сообщения повторяются, пока вы не подтвердите тревогу." />
      <p className="mb-4 flex items-start gap-3 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-blue-900">
        <Info size={20} className="shrink-0 text-accent" aria-hidden />
        Отсечку газа выполняет сертифицированный клапан, ДомКонтроль рассылает тревогу.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title={<span className="flex items-center gap-2.5"><AlarmSmoke size={20} className="text-accent" aria-hidden /> Дым: прихожая</span>} aside={<StatusBadge status={smoke.status} />}>
          <dl className="divide-y divide-line">
            <Row name="Состояние" value={smoke.status === 'alarm' ? 'Обнаружен дым' : smoke.status === 'warn' ? 'Тревога подтверждена' : 'Дыма нет'} />
            <Row name="Сирена" value={siren ? 'Включена' : 'Тихо'} />
            <Row name="Батарея" value={`${smoke.battery}%`} />
            <Row name="Обновлено" value={ago(smoke.updatedAt, now)} />
          </dl>
          {smokeAlarm && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="danger" onClick={() => confirmSmoke()}>Подтвердить</Button>
              <Button variant="secondary" onClick={() => falseSmoke()}>Ложная тревога</Button>
            </div>
          )}
        </Card>
        <Card title={<span className="flex items-center gap-2.5"><Flame size={20} className="text-accent" aria-hidden /> Газ: кухня</span>} aside={<StatusBadge status={gas.status} />}>
          <dl className="divide-y divide-line">
            <Row name="Сигнализатор" value={gas.status === 'alarm' ? 'Утечка газа' : gas.status === 'warn' ? 'Тревога подтверждена' : 'Газа нет'} />
            <Row name="Клапан" value={gas.gasValve === 'open' ? 'Открыт' : 'Закрыт сигнализатором'} />
            <Row name="Питание" value="От сети" />
            <Row name="Обновлено" value={ago(gas.updatedAt, now)} />
          </dl>
          {gas.status !== 'ok' && (
            <p className="mt-3 text-sm text-muted">Звоните 104 или 112. Вернуть подачу газа может только специалист газовой службы.</p>
          )}
          {gasAlarm && (
            <Button variant="danger" className="mt-4" onClick={() => confirmGas()}>Подтвердить</Button>
          )}
        </Card>
      </div>
      <Card title="История" className="mt-4">
        <EventFeed events={events.filter((e) => e.source === 'smoke' || e.source === 'gas').slice(0, 10)} />
      </Card>
    </>
  )
}

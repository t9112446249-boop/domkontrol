import { ArrowLeft, ClipboardList, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoPanel } from '../components/DemoPanel'
import { Footer, Logo } from '../components/layout/Logo'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { STATUS, StatusBadge } from '../components/ui/Status'
import { OUR_FLAT } from '../data/apartment'
import { FLATS, FLOORS, RISERS, type Flat } from '../data/building'
import { closeTicket, createTicket } from '../store/actions'
import { useHome } from '../store/useHome'
import { dateTime } from '../utils/format'

const CELL = {
  ok: 'bg-ok-soft text-ok border-green-200',
  warn: 'bg-yellow-100 text-warn border-yellow-400',
  alarm: 'bg-alarm text-white border-alarm animate-siren',
  offline: 'bg-offline-soft text-offline border-slate-300',
}

/** Квартира из демо попадает в схему обезличенно: только стояк, этаж и тип события. */
function useFlats(): Flat[] {
  const alarms = useHome((s) => s.alarms)
  const online = useHome((s) => s.online)
  const kinds = { leak: 'Протечка', smoke: 'Дым', gas: 'Утечка газа' }
  return FLATS.map((f) => {
    if (f.floor !== OUR_FLAT.floor || f.riser !== OUR_FLAT.riser) return f
    if (!online) return { ...f, status: 'offline', note: 'Хаб не на связи с облаком' }
    if (alarms.length) return { ...f, status: 'alarm', note: alarms.map((a) => kinds[a.kind]).join(', ') }
    return f
  })
}

export default function Uk() {
  const flats = useFlats()
  const [picked, setPicked] = useState('4-2')
  const tickets = useHome((s) => s.tickets)
  const pending = useHome((s) => !!s.pending.ticket)
  const flat = flats.find((f) => `${f.floor}-${f.riser}` === picked)!
  const openTicket = tickets.find((t) => !t.closed)

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Logo />
          <Link to="/app" className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-accent hover:bg-accent-soft">
            <ArrowLeft size={17} aria-hidden /> <span>Кабинет жителя</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 animate-page px-4 pt-6 pb-24">
        <PageTitle title="Кабинет управляющей компании" text="События обезличены: видны только стояк и этаж, без имён и сведений о том, кто дома." />

        <section className="mb-4 rounded-xl border border-yellow-300 bg-warn-soft p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <TriangleAlert size={24} className="shrink-0 text-warn" aria-hidden />
              <div>
                <h2 className="font-semibold">Возможная авария на стояке 2: в 4 квартирах падает температура</h2>
                <p className="mt-0.5 text-sm text-muted">Этажи 3–6, минус 5–7 °C за 2 часа. Похоже на остановку отопления в стояке.</p>
              </div>
            </div>
            {openTicket ? (
              <p className="text-sm font-semibold text-ok">Заявка №{openTicket.id} в работе</p>
            ) : (
              <Button loading={pending} onClick={createTicket}>
                Создать заявку
              </Button>
            )}
          </div>
        </section>

        <div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
          <Card title="Схема дома">
            <div className="grid grid-cols-[2.5rem_repeat(4,1fr)] gap-1.5 text-sm">
              <span className="text-xs text-muted">Этаж</span>
              {Array.from({ length: RISERS }, (_, i) => (
                <span key={i} className="pb-1 text-center text-muted">
                  <span className="hidden sm:inline">Стояк </span>
                  {i + 1}
                </span>
              ))}
              {Array.from({ length: FLOORS }, (_, i) => FLOORS - i).map((floor) => (
                <div key={floor} className="contents">
                  <span className="self-center text-center font-medium text-muted">{floor}</span>
                  {flats
                    .filter((f) => f.floor === floor)
                    .map((f) => {
                      const { icon: Icon, label } = STATUS[f.status]
                      const id = `${f.floor}-${f.riser}`
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={picked === id}
                          aria-label={`Стояк ${f.riser}, этаж ${f.floor}: ${label}`}
                          onClick={() => setPicked(id)}
                          className={`flex h-11 items-center justify-center rounded-lg border transition-shadow ${CELL[f.status]} ${picked === id ? 'ring-2 ring-accent ring-offset-1' : 'hover:ring-1 hover:ring-slate-400'}`}
                        >
                          <Icon size={18} aria-hidden />
                        </button>
                      )
                    })}
                </div>
              ))}
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((s) => (
                <li key={s}>
                  <StatusBadge status={s} />
                </li>
              ))}
            </ul>
          </Card>

          <div className="grid gap-4">
            <Card title={`Стояк ${flat.riser}, этаж ${flat.floor}`} aside={<StatusBadge status={flat.status} />}>
              <p className="text-sm">{flat.note}</p>
            </Card>
            <Card title="Заявки">
              {tickets.length ? (
                <ul className="divide-y divide-line">
                  {tickets.map((t) => (
                    <li key={t.id} className="flex animate-pop items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium">№{t.id}. Отопление, стояк 2</p>
                        <p className="text-sm text-muted">
                          {dateTime(t.at)}, {t.closed ? 'закрыта' : 'в работе'}
                        </p>
                      </div>
                      {!t.closed && (
                        <Button variant="secondary" loading={pending} onClick={() => closeTicket(t.id)}>
                          Закрыть
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2.5 text-sm text-muted">
                  <ClipboardList size={18} aria-hidden /> Заявок пока нет.
                </p>
              )}
            </Card>
          </div>
        </div>
      </main>
      <Footer />
      <DemoPanel />
    </div>
  )
}

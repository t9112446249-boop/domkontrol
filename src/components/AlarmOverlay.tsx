import { AlarmSmoke, Droplets, Flame, Phone, ShieldCheck, Siren } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as actions from '../store/actions'
import { useHome } from '../store/useHome'
import { time } from '../utils/format'
import { ConfirmOpenValve } from './ConfirmOpenValve'
import { Button } from './ui/Button'

const ICONS = { leak: Droplets, smoke: AlarmSmoke, gas: Flame }

/** Полноэкранная тревога. На широком экране чат с ботом остаётся виден справа. */
export function AlarmOverlay() {
  const alarm = useHome((s) => s.alarms.findLast((a) => !a.hidden))
  const siren = useHome((s) => s.siren)
  const valve = useHome((s) => s.valve.state)
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const kind = alarm?.kind

  useEffect(() => {
    if (kind) ref.current?.focus()
    setConfirm(false)
  }, [kind])

  if (!alarm) return null
  const Icon = ICONS[alarm.kind]

  const details = () => {
    actions.hideAlarm(alarm.kind)
    navigate(alarm.kind === 'leak' ? '/app/leak' : '/app/safety')
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-red-700 p-4 xl:pr-84">
      <div
        ref={ref}
        role="alertdialog"
        aria-label={alarm.title}
        tabIndex={-1}
        className="my-auto w-full max-w-md animate-pop text-center text-white outline-none"
      >
        <div className="relative mx-auto mb-8 grid size-28 place-items-center">
          <span className="absolute inset-2 animate-ring rounded-full bg-white/50" />
          <span className="relative grid size-28 place-items-center rounded-full bg-white text-alarm">
            <Icon size={56} aria-hidden />
          </span>
        </div>
        <h2 className="text-3xl font-bold sm:text-4xl">{alarm.title}</h2>
        <p className="mt-3 text-lg text-balance">{alarm.text}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium">
          <span>{time(alarm.at)}</span>
          {siren && (
            <span className="flex items-center gap-1.5">
              <Siren size={17} className="animate-siren" aria-hidden /> Сирена включена
            </span>
          )}
          {alarm.note && (
            <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-ok">
              <ShieldCheck size={17} aria-hidden /> {alarm.note}
            </span>
          )}
        </div>

        <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
          {alarm.kind === 'leak' && (
            <>
              {valve === 'open' || valve === 'closing' ? (
                <Button variant="secondary" loading={valve === 'closing'} onClick={() => actions.closeValve()}>
                  Закрыть кран
                </Button>
              ) : (
                <Button variant="secondary" loading={valve === 'opening'} onClick={() => setConfirm(true)}>
                  Открыть кран
                </Button>
              )}
              <Button variant="secondary" onClick={() => actions.falseLeak()}>
                Ложная тревога
              </Button>
              <Button variant="secondary" onClick={actions.callUk}>
                <Phone size={17} aria-hidden /> Позвонить в УК
              </Button>
            </>
          )}
          {alarm.kind === 'smoke' && (
            <>
              <Button variant="secondary" onClick={() => actions.confirmSmoke()}>
                Подтвердить
              </Button>
              <Button variant="secondary" onClick={() => actions.falseSmoke()}>
                Ложная тревога
              </Button>
            </>
          )}
          {alarm.kind === 'gas' && (
            <Button variant="secondary" onClick={() => actions.confirmGas()}>
              Подтвердить
            </Button>
          )}
          <button
            type="button"
            onClick={details}
            className={`min-h-11 rounded-lg border border-white/60 px-4 text-sm font-semibold hover:bg-white/10 ${alarm.kind === 'smoke' ? 'sm:col-span-2' : ''}`}
          >
            Подробнее в кабинете
          </button>
        </div>
      </div>
      {confirm && <ConfirmOpenValve onClose={() => setConfirm(false)} />}
    </div>
  )
}

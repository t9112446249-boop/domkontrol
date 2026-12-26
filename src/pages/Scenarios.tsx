import { Plus, Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Switch } from '../components/ui/Switch'
import { addRule, removeRule, toggleRule } from '../store/actions'
import { useHome } from '../store/useHome'
import type { RuleAction, RuleTrigger } from '../types'

const TRIGGERS: Record<RuleTrigger, string> = {
  leak: 'Протечка',
  smoke: 'Дым',
  gas: 'Утечка газа',
  window: 'Окно открыто',
  away: 'Режим «Уехал»',
  offline: 'Датчик не на связи 2 ч',
}

const ACTIONS: Record<RuleAction, string> = {
  notify: 'отправить уведомление',
  siren: 'включить сирену',
  closeValve: 'закрыть кран воды',
  lowerHeat: 'снизить нагрев до 18 °C',
}

function RuleBuilder({ onClose }: { onClose: () => void }) {
  const [trigger, setTrigger] = useState<RuleTrigger>('smoke')
  const [action, setAction] = useState<RuleAction>('closeValve')
  const title = `${TRIGGERS[trigger]} → ${ACTIONS[action]}`
  const exists = useHome((s) => s.rules.some((r) => r.title === title))
  return (
    <Modal title="Новое правило" onClose={onClose}>
      <label className="block text-sm font-medium">
        Если
        <select className="field mt-1.5" value={trigger} onChange={(e) => setTrigger(e.target.value as RuleTrigger)}>
          {Object.entries(TRIGGERS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-medium">
        То
        <select className="field mt-1.5" value={action} onChange={(e) => setAction(e.target.value as RuleAction)}>
          {Object.entries(ACTIONS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-4 rounded-lg bg-page px-3 py-2.5 text-sm font-medium">{title}</p>
      {exists && <p className="mt-2 text-sm font-medium text-warn">Такое правило уже есть.</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Отмена
        </Button>
        <Button
          disabled={exists}
          onClick={() => {
            addRule({ title, trigger, customAction: action, description: 'Ваше правило. Проверьте его через кнопку «Демо».' })
            onClose()
          }}
        >
          Создать
        </Button>
      </div>
    </Modal>
  )
}

export default function Scenarios() {
  const rules = useHome((s) => s.rules)
  const pending = useHome((s) => s.pending)
  const [building, setBuilding] = useState(false)
  const leakOff = rules.some((r) => r.id === 'leak' && !r.enabled)

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <PageTitle title="Сценарии" text="Правила «если — то», которые система выполняет сама." />
        <Button className="mb-5" loading={!!pending['new-rule']} onClick={() => setBuilding(true)}>
          <Plus size={18} aria-hidden /> Создать правило
        </Button>
      </div>
      {leakOff && (
        <p role="alert" className="mb-4 flex animate-pop items-start gap-3 rounded-xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
          <TriangleAlert size={20} className="shrink-0" aria-hidden />
          Автоматическое закрытие крана выключено. При протечке воду придётся перекрывать самостоятельно.
        </p>
      )}
      <Card>
        <ul className="divide-y divide-line">
          {rules.map((r) => (
            <li key={r.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className={`font-semibold ${r.enabled ? '' : 'text-muted'}`}>{r.title}</p>
                <p className="mt-0.5 text-sm text-muted">{r.description}</p>
              </div>
              {r.customAction && (
                <button type="button" aria-label={`Удалить правило «${r.title}»`} onClick={() => removeRule(r.id)} className="rounded-lg p-2.5 text-muted hover:bg-slate-100 hover:text-alarm">
                  <Trash2 size={18} />
                </button>
              )}
              <Switch checked={r.enabled} label={r.title} loading={!!pending[`rule-${r.id}`]} onChange={() => toggleRule(r.id)} />
            </li>
          ))}
        </ul>
      </Card>
      {building && <RuleBuilder onClose={() => setBuilding(false)} />}
    </>
  )
}

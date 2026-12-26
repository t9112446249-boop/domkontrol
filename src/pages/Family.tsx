import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { EventFeed } from '../components/EventFeed'
import { Button } from '../components/ui/Button'
import { Card, PageTitle } from '../components/ui/Card'
import { addMember } from '../store/actions'
import { useHome } from '../store/useHome'
import type { Role } from '../types'

const ROLES: Record<Role, { name: string; can: string }> = {
  owner: { name: 'Владелец', can: 'Управляет краном, отоплением и сценариями, добавляет участников' },
  family: { name: 'Член семьи', can: 'Видит датчики, подтверждает тревоги, меняет температуру' },
  trusted: { name: 'Доверенный контакт', can: 'Получает только тревоги и подтверждает, что принял их' },
}

export default function Family() {
  const members = useHome((s) => s.members)
  const events = useHome((s) => s.events)
  const pending = useHome((s) => !!s.pending.member)
  const [name, setName] = useState('')
  const [role, setRole] = useState<Role>('trusted')

  return (
    <>
      <PageTitle title="Семья и уведомления" text="Кому приходят тревоги и кто может управлять квартирой." />
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card title="Участники">
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent">{m.name[0].toUpperCase()}</span>
                <div className="min-w-0">
                  <p className="font-medium break-words">
                    {m.name}, {ROLES[m.role].name.toLowerCase()}
                  </p>
                  <p className="text-sm text-muted">{ROLES[m.role].can}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Добавить участника">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              addMember(name.trim(), role)
              setName('')
            }}
          >
            <label className="block text-sm font-medium">
              Имя
              <input className="field mt-1.5" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Роль
              <select className="field mt-1.5" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="family">Член семьи</option>
                <option value="trusted">Доверенный контакт</option>
              </select>
            </label>
            <Button type="submit" className="mt-5" loading={pending} disabled={!name.trim()}>
              <UserPlus size={18} aria-hidden /> Добавить
            </Button>
          </form>
        </Card>
      </div>
      <Card title="Журнал" className="mt-4">
        <EventFeed events={events} />
      </Card>
    </>
  )
}

import {
  Bot,
  Building2,
  ChartPie,
  CloudOff,
  Cpu,
  Droplets,
  Ellipsis,
  Gauge,
  LayoutDashboard,
  LogOut,
  OctagonAlert,
  ShieldAlert,
  Siren,
  Thermometer,
  Users,
  Workflow,
} from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { muteSiren } from '../../store/actions'
import { set, useHome } from '../../store/useHome'
import { AlarmOverlay } from '../AlarmOverlay'
import { DemoPanel } from '../DemoPanel'
import { TelegramPhone } from '../TelegramPhone'
import { HubStatus } from './HubStatus'
import { Footer, Logo } from './Logo'

const NAV = [
  { to: '/app', label: 'Главная', icon: LayoutDashboard },
  { to: '/app/leak', label: 'Протечка', icon: Droplets },
  { to: '/app/heating', label: 'Отопление', icon: Thermometer },
  { to: '/app/safety', label: 'Дым и газ', icon: ShieldAlert },
  { to: '/app/meters', label: 'Счётчики', icon: Gauge },
  { to: '/app/scenarios', label: 'Сценарии', icon: Workflow },
  { to: '/app/devices', label: 'Устройства', icon: Cpu },
  { to: '/app/analytics', label: 'Аналитика', icon: ChartPie },
  { to: '/app/family', label: 'Семья', icon: Users },
]

const itemClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
    isActive ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-slate-100 hover:text-ink'
  }`

const tabClass = (active: boolean) =>
  `relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${active ? 'text-accent' : 'text-muted'}`

function Banners() {
  const alarms = useHome((s) => s.alarms)
  const siren = useHome((s) => s.siren)
  const online = useHome((s) => s.online)
  const queued = useHome((s) => s.botQueue.length)
  return (
    <>
      {!online && (
        <p className="flex items-center gap-2.5 bg-warn-soft px-4 py-2.5 text-sm font-medium text-warn">
          <CloudOff size={18} className="shrink-0" aria-hidden />
          <span>
            Облако недоступно. Локальная защита активна.
            {queued > 0 && ` Сообщений ждут отправки в Telegram: ${queued}.`}
          </span>
        </p>
      )}
      {alarms
        .filter((a) => a.hidden)
        .map((a) => (
          <Link
            key={a.kind}
            to={a.kind === 'leak' ? '/app/leak' : '/app/safety'}
            className="flex items-center gap-2.5 bg-alarm px-4 py-2.5 text-sm font-semibold text-white"
          >
            <OctagonAlert size={18} className="shrink-0" aria-hidden />
            {a.title}. Открыть раздел
          </Link>
        ))}
      {siren && (
        <div className="flex items-center justify-between gap-3 bg-alarm-soft px-4 py-2 text-sm font-semibold text-alarm">
          <span className="flex items-center gap-2.5">
            <Siren size={18} className="animate-siren" aria-hidden />
            Сирена включена
          </span>
          <button type="button" onClick={muteSiren} className="min-h-9 rounded-lg border border-red-200 bg-white px-3">
            Выключить
          </button>
        </div>
      )}
    </>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const [more, setMore] = useState(false)
  const unread = useHome((s) => s.botUnread)
  const siren = useHome((s) => s.siren)
  const alarmOpen = useHome((s) => s.alarms.some((a) => !a.hidden))

  useEffect(() => {
    setMore(false)
    window.scrollTo(0, 0)
  }, [pathname])

  // Чат виден: на отдельной вкладке или в правой колонке широкого экрана.
  useEffect(() => {
    if (unread && (pathname === '/app/bot' || window.matchMedia('(min-width: 1280px)').matches)) set({ botUnread: 0 })
  }, [unread, pathname])

  const mobileMain = [NAV[0], NAV[1], NAV[2]]
  const moreActive = !mobileMain.some((n) => n.to === pathname) && pathname !== '/app/bot'

  return (
    <div className="min-h-dvh bg-page">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <Logo to="/app" />
          <div className="flex min-w-0 items-center gap-4">
            <HubStatus />
            <span className="hidden items-center gap-2.5 text-sm font-medium md:flex">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-white">С</span>
              Сергей
            </span>
          </div>
        </div>
      </header>

      <div className="flex">
        <nav aria-label="Разделы" className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-52 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-white p-3 lg:flex">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={itemClass}>
              <Icon size={19} aria-hidden />
              {label}
            </NavLink>
          ))}
          <NavLink to="/app/bot" className={(s) => `${itemClass(s)} xl:hidden`}>
            <Bot size={19} aria-hidden />
            Telegram-бот
            {unread > 0 && <span className="ml-auto rounded-full bg-alarm px-2 text-xs leading-5 text-white">{unread}</span>}
          </NavLink>
          <div className="mt-auto border-t border-line pt-2">
            <NavLink to="/uk" className={itemClass}>
              <Building2 size={19} aria-hidden />
              Кабинет УК
            </NavLink>
            <NavLink to="/" className={() => itemClass({ isActive: false })}>
              <LogOut size={19} aria-hidden />
              Выйти
            </NavLink>
          </div>
        </nav>

        <div className="flex min-h-[calc(100dvh-4rem)] min-w-0 flex-1 flex-col pb-14 lg:pb-0">
          <div className="sticky top-16 z-20">
            <Banners />
          </div>
          <main key={pathname} className="mx-auto w-full max-w-6xl flex-1 animate-page px-4 pt-6 pb-24 md:px-6">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100" />}>
              <Outlet />
            </Suspense>
          </main>
          <Footer />
        </div>

        <aside
          aria-label="Telegram-бот"
          className={`sticky top-16 hidden h-[calc(100dvh-4rem)] w-80 shrink-0 border-l border-line bg-white p-4 xl:block ${alarmOpen ? 'z-50' : ''}`}
        >
          <TelegramPhone />
        </aside>
      </div>

      {more && (
        <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setMore(false)}>
          <nav aria-label="Другие разделы" className="absolute inset-x-0 bottom-14 grid animate-pop grid-cols-2 gap-1 rounded-t-xl bg-white p-4">
            {NAV.slice(3).map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={itemClass}>
                <Icon size={19} aria-hidden />
                {label}
              </NavLink>
            ))}
            <NavLink to="/uk" className={itemClass}>
              <Building2 size={19} aria-hidden />
              Кабинет УК
            </NavLink>
            <NavLink to="/" className={() => itemClass({ isActive: false })}>
              <LogOut size={19} aria-hidden />
              Выйти
            </NavLink>
          </nav>
        </div>
      )}
      <nav aria-label="Основные разделы" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white lg:hidden">
        {mobileMain.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end className={({ isActive }) => tabClass(isActive && !more)}>
            <Icon size={21} aria-hidden />
            {label}
          </NavLink>
        ))}
        <NavLink to="/app/bot" className={({ isActive }) => tabClass(isActive && !more)}>
          <Bot size={21} aria-hidden />
          Бот
          {unread > 0 && (
            <span className="absolute top-1 left-1/2 ml-1.5 rounded-full bg-alarm px-1.5 text-[11px] leading-4 text-white">{unread}</span>
          )}
        </NavLink>
        <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={tabClass(more || moreActive)}>
          <Ellipsis size={21} aria-hidden />
          Ещё
        </button>
      </nav>

      {siren && <div aria-hidden className="siren-glow pointer-events-none fixed inset-0 z-35" />}
      <AlarmOverlay />
      <DemoPanel besideChat />
    </div>
  )
}

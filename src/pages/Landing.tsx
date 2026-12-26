import { ArrowRight, Check, Droplets, Send, Thermometer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FloorPlan } from '../components/FloorPlan'
import { Footer, Logo } from '../components/layout/Logo'
import { KITS, KITS_NOTE } from '../data/kits'

const BENEFITS = [
  {
    icon: Droplets,
    title: 'Защита от протечек',
    text: 'Датчик заметил воду — хаб за секунды закрывает кран на вводе. Интернет для этого не нужен.',
  },
  {
    icon: Thermometer,
    title: 'Экономия тепла',
    text: 'Ночью и в отъезде нагрев снижается сам. Открыли окно — батарея не греет улицу.',
  },
  {
    icon: Send,
    title: 'Тревоги через бота',
    text: 'Сообщение о воде, дыме или газе приходит всей семье. Ответить можно кнопкой прямо в чате.',
  },
]

const STEPS = [
  ['Датчик замечает', 'Вода на полу, дым, газ, холод или открытое окно.'],
  ['Хаб решает на месте', 'Аварийные правила хранятся в квартире и работают без интернета.'],
  ['Кран закрывается, вы знаете', 'Автоматика срабатывает сразу, а подробности приходят в кабинет и в чат с ботом.'],
]

const cta = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 font-semibold text-white transition-colors hover:bg-accent-dark'

export function Landing() {
  return (
    <div className="animate-page">
      <header className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            className="hidden text-muted hover:text-ink sm:block"
            onClick={() => document.getElementById('kits')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Комплекты
          </button>
          <Link to="/uk" className="hidden text-muted hover:text-ink sm:block">
            Для УК
          </Link>
          <Link to="/login" className="flex min-h-11 items-center rounded-lg border border-slate-300 px-4 hover:bg-slate-50">
            Войти
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 lg:grid-cols-[1fr_1.1fr] lg:pt-14 lg:pb-24">
          <div>
            <h1 className="text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl">Квартира, которая защищает себя сама</h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Датчики замечают протечку, дым, газ и холод. Автоматика сразу реагирует, а вы видите всё в кабинете и в чате с ботом.
            </p>
            <Link to="/login" className={`${cta} mt-8`}>
              Войти в демо <ArrowRight size={19} aria-hidden />
            </Link>
          </div>
          <div className="rounded-xl border border-line bg-white p-3 shadow-card sm:p-5">
            <FloorPlan />
            <p className="mt-3 text-center text-sm text-muted">Так квартира выглядит в кабинете. Показания смоделированы.</p>
          </div>
        </section>

        <section className="bg-page py-16">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 md:grid-cols-3">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl border border-line bg-white p-6 shadow-card">
                <Icon size={28} className="text-accent" aria-hidden />
                <h2 className="mt-4 text-lg font-semibold">{title}</h2>
                <p className="mt-2 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight">Что происходит при аварии</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-accent pt-4">
                <h3 className="text-lg font-semibold">
                  {i + 1}. {title}
                </h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="kits" className="bg-page py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-bold tracking-tight">Комплекты</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Вы платите за оборудование один раз, обязательной подписки нет. Подходят датчики Zigbee разных брендов.
            </p>
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {KITS.map((kit) => (
                <div
                  key={kit.name}
                  className={`flex flex-col rounded-xl border bg-white p-6 shadow-card ${kit.featured ? 'border-accent ring-1 ring-accent' : 'border-line'}`}
                >
                  <h3 className="text-lg font-semibold">{kit.name}</h3>
                  <p className="text-sm text-muted">{kit.summary}</p>
                  <p className="mt-4 text-3xl font-bold tracking-tight">{kit.price}</p>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {kit.items.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <Check size={18} className="shrink-0 text-accent" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-muted">{KITS_NOTE}</p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <p className="text-5xl font-bold tracking-tight text-accent">80,4 тыс. ₽</p>
            <p className="mt-2 text-muted">Средняя страховая выплата за залив квартиры в 2025 году, данные «Ренессанс Страхования».</p>
          </div>
          <div>
            <p className="text-xl font-semibold">Базовый комплект стоит почти в 5 раз меньше.</p>
            <Link to="/login" className={`${cta} mt-5`}>
              Войти в демо <ArrowRight size={19} aria-hidden />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

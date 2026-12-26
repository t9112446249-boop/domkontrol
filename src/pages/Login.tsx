import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Footer, Logo } from '../components/layout/Logo'
import { Button } from '../components/ui/Button'

const CODE_LENGTH = 4

function CodeInput({ onComplete, disabled }: { onComplete: () => void; disabled: boolean }) {
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => refs.current[0]?.focus(), [])

  const fill = (from: number, value: string) => {
    const clean = value.replace(/\D/g, '')
    const next = [...digits]
    if (!clean) next[from] = ''
    clean.split('').forEach((d, i) => from + i < CODE_LENGTH && (next[from + i] = d))
    setDigits(next)
    if (clean) refs.current[Math.min(from + clean.length, CODE_LENGTH - 1)]?.focus()
    if (next.every(Boolean)) onComplete()
  }

  return (
    <div className="flex justify-between gap-3">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Цифра ${i + 1} из ${CODE_LENGTH}`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => fill(i, e.target.value.length > 1 && d ? e.target.value.replace(d, '') || d : e.target.value)}
          onPaste={(e: ClipboardEvent) => {
            e.preventDefault()
            fill(0, e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH))
          }}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus()
          }}
          className="h-16 w-full min-w-0 rounded-xl border border-slate-300 text-center text-2xl font-bold disabled:bg-slate-50"
        />
      ))}
    </div>
  )
}

export function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'password' | 'code'>('password')
  const [phone, setPhone] = useState('+7 900 000-00-00')
  const [password, setPassword] = useState('demo1234')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const wait = (next: () => void) => {
    setLoading(true)
    timer.current = window.setTimeout(() => {
      setLoading(false)
      next()
    }, 1000)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (phone.replace(/\D/g, '').length !== 11) return setError('Введите телефон полностью, 11 цифр.')
    if (!password) return setError('Введите пароль. В демо подойдёт любой.')
    setError('')
    wait(() => setStep('code'))
  }

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <header className="px-4 py-5 sm:px-8">
        <Logo />
      </header>
      <main className="grid flex-1 place-items-center px-4 pb-16">
        <div key={step} className="w-full max-w-sm animate-page rounded-xl border border-line bg-white p-6 shadow-card">
          {step === 'password' ? (
            <form onSubmit={submit} noValidate>
              <h1 className="text-2xl font-bold tracking-tight">Вход в кабинет</h1>
              <p className="mt-1 text-sm text-muted">Демо-данные уже введены. Они никуда не отправляются.</p>
              <label className="mt-5 block text-sm font-medium">
                Телефон
                <input className="field mt-1.5" type="tel" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
              <label className="mt-4 block text-sm font-medium">
                Пароль
                <input className="field mt-1.5" type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
              </label>
              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-alarm">
                  {error}
                </p>
              )}
              <Button type="submit" loading={loading} className="mt-5 w-full">
                Продолжить
              </Button>
            </form>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight">Код из Telegram</h1>
              <p className="mt-1 mb-5 text-sm text-muted">Бот «ДомКонтроль» прислал код. В демо подойдут любые 4 цифры.</p>
              <CodeInput disabled={loading} onComplete={() => wait(() => navigate('/app'))} />
              <Button loading={loading} variant="ghost" className="mt-4 w-full" onClick={() => setStep('password')}>
                {loading ? 'Проверяю код…' : <><ArrowLeft size={17} aria-hidden /> Назад</>}
              </Button>
            </>
          )}
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
            <ShieldCheck size={17} className="text-ok" aria-hidden /> Двухфакторный вход
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}

import { LoaderCircle } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

const STYLES = {
  primary: 'bg-accent text-white hover:bg-accent-dark',
  secondary: 'border border-slate-300 bg-white text-ink hover:bg-slate-50',
  danger: 'bg-alarm text-white hover:bg-red-700',
  ghost: 'text-accent hover:bg-accent-soft',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof STYLES
  loading?: boolean
}

export function Button({ variant = 'primary', loading, disabled, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-55 ${STYLES[variant]} ${className}`}
      {...rest}
    >
      {loading && <LoaderCircle size={17} className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

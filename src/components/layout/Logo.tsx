import { Link } from 'react-router-dom'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex shrink-0 items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#2563EB" />
        <path d="M7 15.500 16 8l9 7.500V24a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 7 24z" fill="#fff" />
        <path d="m12 18 3 3 5.500-5.500" fill="none" stroke="#2563EB" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      ДомКонтроль
    </Link>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-5 text-center text-sm text-muted">
      Демо-версия. Данные смоделированы.
    </footer>
  )
}

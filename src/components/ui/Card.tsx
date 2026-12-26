import type { ReactNode } from 'react'

interface Props {
  title?: ReactNode
  aside?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, aside, className = '', children }: Props) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-white p-5 shadow-card ${className}`}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {text && <p className="mt-1 max-w-2xl text-sm text-muted">{text}</p>}
    </div>
  )
}

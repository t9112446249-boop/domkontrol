import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Нативный <dialog>: фокус и Escape работают сами. Рендерится, только пока открыт. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="w-[min(28rem,calc(100vw-2rem))] animate-pop rounded-xl bg-white p-0 text-ink shadow-float"
    >
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть окно" className="-m-2 rounded-lg p-2.5 text-muted hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

import { LoaderCircle } from 'lucide-react'

interface Props {
  checked: boolean
  label: string
  loading?: boolean
  onChange: () => void
}

export function Switch({ checked, label, loading, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={loading}
      onClick={onChange}
      className="group -m-2 shrink-0 p-2"
    >
      <span className={`relative block h-7 w-12 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-slate-300'}`}>
        <span
          className={`absolute top-0.5 left-0.5 grid size-6 place-items-center rounded-full bg-white text-accent shadow transition-transform ${checked ? 'translate-x-5' : ''}`}
        >
          {loading && <LoaderCircle size={14} className="animate-spin" />}
        </span>
      </span>
    </button>
  )
}

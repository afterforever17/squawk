import { Funnel } from 'lucide-react'
import type { FilterMode } from './types'

export function FilteredRawToggle({
  mode,
  onChange
}: {
  mode: FilterMode
  onChange: (mode: FilterMode) => void
}) {
  return (
    <div className="inline-flex h-10 flex-none items-center gap-0.75 rounded-xl border border-border bg-card p-0.75">
      <button
        onClick={() => onChange('filtered')}
        className={`inline-flex h-full items-center gap-1.75 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
          mode === 'filtered' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
        }`}
      >
        <Funnel className="size-3.5" />
        Filtered
      </button>
      <button
        onClick={() => onChange('raw')}
        className={`inline-flex h-full items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
          mode === 'raw' ? 'bg-secondary text-foreground' : 'text-muted-foreground'
        }`}
      >
        Raw
      </button>
    </div>
  )
}

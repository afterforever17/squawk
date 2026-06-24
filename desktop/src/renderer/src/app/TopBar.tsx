import { Search } from 'lucide-react'
import { NotificationBell } from './NotificationBell'

export function TopBar() {
  return (
    <header className="flex h-16 flex-none items-center gap-4 border-b border-border px-6">
      <div className="mx-auto flex h-10.5 max-w-180 flex-1 items-center gap-2.5 rounded-[11px] border border-border bg-card px-3.5 text-muted-foreground focus-within:border-ring">
        <Search className="size-4 flex-none" />
        <input
          placeholder="Search games, achievements, players"
          className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <span className="flex-none whitespace-nowrap rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          Ctrl K
        </span>
      </div>
      <NotificationBell />
    </header>
  )
}

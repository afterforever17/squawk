import { Bell } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Wip } from './Wip'

export function NotificationBell() {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Notifications"
        className="grid size-10.5 flex-none place-items-center rounded-[11px] border border-border bg-card text-foreground transition-colors hover:bg-accent"
      >
        <Bell className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-85 overflow-hidden p-0">
        <div className="border-b border-border px-3.5 py-3">
          <span className="font-display text-xs tracking-[1px]">NOTIFICATIONS</span>
        </div>
        <div className="px-4 py-8">
          <Wip compact quote="Nothing here. Pretty sure the dog ate them." />
        </div>
      </PopoverContent>
    </Popover>
  )
}

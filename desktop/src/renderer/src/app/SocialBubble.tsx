import { useState } from 'react'
import { MessageCircle, Minus } from 'lucide-react'
import { BrandBand } from '@/components/brand/BrandBand'
import { Wip } from './Wip'

export function SocialBubble() {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button
        aria-label="Open friends"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="size-6" />
      </button>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex h-118 w-86 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
      <BrandBand />
      <div className="flex flex-none items-center justify-between border-b border-border py-2.5 pl-3.5 pr-2.5">
        <span className="font-display text-xs tracking-[1px]">FRIENDS</span>
        <button
          aria-label="Collapse"
          onClick={() => setOpen(false)}
          className="grid size-7.5 flex-none place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Minus className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center p-5">
        <Wip compact quote="Your friends list is still in matchmaking." />
      </div>
    </div>
  )
}
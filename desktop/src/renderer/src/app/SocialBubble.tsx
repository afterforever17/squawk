import { useState } from 'react'
import { Users } from 'lucide-react'
import { FriendsPanel } from '@/friends/FriendsPanel'

export function SocialBubble() {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button
        aria-label="Open friends"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform hover:-translate-y-0.5"
      >
        <Users className="size-6" />
      </button>
    )
  }

  return <FriendsPanel onCollapse={() => setOpen(false)} />
}

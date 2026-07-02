import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { BrandBand } from '@/components/brand/BrandBand'
import { ProfilePanel } from './ProfilePanel'
import { useProfileById } from './useProfile'

function PlayerProfileBody({ userId }: { userId: number }) {
  const { data: profile, isPending, isError, error } = useProfileById(userId)

  if (isPending) {
    return (
      <div className="grid min-h-40 place-items-center p-7 text-sm text-muted-foreground">
        Loading profile…
      </div>
    )
  }
  if (isError) {
    return (
      <div className="grid min-h-40 place-items-center p-7 text-sm text-destructive">
        {error.message}
      </div>
    )
  }

  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <ProfilePanel profile={profile} isMe={false} />
    </div>
  )
}

export function PlayerProfileDialog({
  userId,
  open,
  onOpenChange
}: {
  userId: number | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[calc(100vh-48px)] w-[min(640px,92vw)] max-w-none flex-col gap-0 overflow-hidden bg-card p-0"
      >
        <BrandBand />
        <DialogTitle className="sr-only">Profile</DialogTitle>
        {userId !== null && open && <PlayerProfileBody userId={userId} />}
      </DialogContent>
    </Dialog>
  )
}

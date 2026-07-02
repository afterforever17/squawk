import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { BrandBand } from '@/components/brand/BrandBand'
import { useProfile } from '@/profile/useProfile'
import { ProfilePanel } from '@/profile/ProfilePanel'

function ProfileDialogBody() {
  const { data: profile, isPending, isError, error } = useProfile()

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
      <ProfilePanel profile={profile} isMe />
    </div>
  )
}

export function ProfileDialog() {
  return (
    <Dialog>
      <DialogTrigger className="mt-3.5 w-full rounded-lg border border-border py-2.25 text-sm font-medium transition-colors hover:bg-accent">
        View profile
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[calc(100vh-48px)] w-[min(640px,92vw)] max-w-none flex-col gap-0 overflow-hidden bg-card p-0"
      >
        <BrandBand />
        <DialogTitle className="sr-only">Profile</DialogTitle>
        <ProfileDialogBody />
      </DialogContent>
    </Dialog>
  )
}

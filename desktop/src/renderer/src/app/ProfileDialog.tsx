import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { BrandBand } from '@/components/brand/BrandBand'
import { Wip } from './Wip'

export function ProfileDialog() {
  return (
    <Dialog>
      <DialogTrigger className="mt-3.5 w-full rounded-[9px] border border-border py-2.25 text-[13px] font-medium transition-colors hover:bg-accent">
        View profile
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-[min(600px,86vh)] w-[min(640px,92vw)] max-w-none flex-col overflow-hidden p-0"
      >
        <BrandBand />
        <DialogTitle className="sr-only">Profile</DialogTitle>
        <div className="flex flex-1 items-center justify-center p-7">
          <Wip quote="Your profile is currently having an identity crisis." />
        </div>
      </DialogContent>
    </Dialog>
  )
}

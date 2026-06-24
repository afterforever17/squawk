import { Settings } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { BrandBand } from '@/components/brand/BrandBand'
import { Wip } from './Wip'

export function SettingsDialog() {
  return (
    <Dialog>
      <DialogTrigger className="flex w-full items-center gap-3 rounded-[9px] px-3 py-2.25 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
        <Settings className="size-5" />
        Settings
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-[min(600px,86vh)] w-[min(640px,92vw)] max-w-none flex-col overflow-hidden p-0"
      >
        <BrandBand />
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <div className="flex flex-1 items-center justify-center p-7">
          <Wip quote="The settings packed up and moved without leaving a note." />
        </div>
      </DialogContent>
    </Dialog>
  )
}

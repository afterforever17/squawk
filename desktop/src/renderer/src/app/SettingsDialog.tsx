import { Settings, Gamepad2 } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { BrandBand } from '@/components/brand/BrandBand'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useDisconnectSteam } from '@/steam/useDisconnectSteam'

export function SettingsDialog() {
  const { data: connection } = useSteamConnection()
  const { disconnect, isDisconnecting } = useDisconnectSteam()

  return (
    <Dialog>
      <DialogTrigger className="flex w-full items-center gap-3 rounded-[9px] px-3 py-[9px] text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
        <Settings className="size-5" />
        Settings
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-[min(600px,86vh)] w-[min(640px,92vw)] max-w-none flex-col overflow-hidden p-0"
      >
        <BrandBand />
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <div className="flex-1 overflow-auto p-7">
          <h2 className="font-display text-[22px] tracking-[0.3px]">Connections</h2>
          <p className="mt-2 text-[14px] leading-[1.55] text-muted-foreground">
            Linked accounts Squawk imports from.
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card px-4 py-3">
              <div className="grid size-10 flex-none place-items-center rounded-[9px] border border-[#33506f] bg-[#1b2838] text-[#cfe0f0]">
                <SiSteam className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">Steam</div>
                {connection?.connected ? (
                  <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <span className="size-2 rounded-full bg-primary" />
                    Connected
                    {connection.externalUsername ? ` as ${connection.externalUsername}` : ''}
                  </div>
                ) : (
                  <div className="text-[13px] text-muted-foreground">Not connected</div>
                )}
              </div>
              {connection?.connected && (
                <button
                  onClick={() => disconnect()}
                  disabled={isDisconnecting}
                  className="inline-flex h-9 flex-none items-center justify-center rounded-[9px] border border-[#5a342e] px-3.5 text-[13px] font-semibold text-destructive transition-colors hover:bg-[rgba(224,84,66,0.12)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDisconnecting ? 'Disconnecting…' : 'Disconnect'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-[12px] border border-border bg-card px-4 py-3 opacity-60">
              <div className="grid size-10 flex-none place-items-center rounded-[9px] bg-secondary text-muted-foreground">
                <Gamepad2 className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">Xbox</div>
                <div className="text-[13px] text-muted-foreground">Coming soon</div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

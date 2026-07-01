import { Settings, Gamepad2, Funnel } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { useNavigate } from 'react-router'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { BrandBand } from '@/components/brand/BrandBand'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useDisconnectSteam } from '@/steam/useDisconnectSteam'
import { usePersonalization } from '@/personalization/usePersonalization'

export function SettingsDialog() {
  const navigate = useNavigate()
  const { data: connection } = useSteamConnection()
  const { disconnect, isDisconnecting } = useDisconnectSteam()
  const { data: personalization } = usePersonalization()

  return (
    <Dialog>
      <DialogTrigger className="flex w-full items-center gap-3 rounded-lg px-3 py-2.25 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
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
          <h2 className="font-display text-2xl tracking-[0.3px]">Connections</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Linked accounts Squawk imports from.
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <div className="grid size-10 flex-none place-items-center rounded-lg border border-[#33506f] bg-[#1b2838] text-[#cfe0f0]">
                <SiSteam className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-semibold">Steam</div>
                {connection?.connected ? (
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <span className="size-2 rounded-full bg-primary" />
                    Connected
                    {connection.externalUsername ? ` as ${connection.externalUsername}` : ''}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">Not connected</div>
                )}
              </div>
              {connection?.connected && (
                <button
                  onClick={() => disconnect()}
                  disabled={isDisconnecting}
                  className="inline-flex h-9 flex-none items-center justify-center rounded-lg border border-destructive/35 px-3.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDisconnecting ? 'Disconnecting…' : 'Disconnect'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 opacity-60">
              <div className="grid size-10 flex-none place-items-center rounded-lg bg-secondary text-muted-foreground">
                <Gamepad2 className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-base font-semibold">Xbox</div>
                <div className="text-sm text-muted-foreground">Coming soon</div>
              </div>
            </div>
          </div>

          <h2 className="mt-8 font-display text-2xl tracking-[0.3px]">Personalization</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            What counts toward your completion.
          </p>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
            <div className="grid size-10 flex-none place-items-center rounded-lg bg-brand-green/10 text-brand-green">
              <Funnel className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base font-semibold">Playstyle</div>
              <div className="text-sm text-muted-foreground">
                {personalization?.questionnaireCompleted
                  ? `${personalization.filterPresetName ?? 'Custom'} playstyle`
                  : 'Not set. Raw completion is shown.'}
              </div>
            </div>
            <Button
              variant="outline"
              className="flex-none"
              onClick={() => navigate('/personalize', { state: { edit: true } })}
            >
              {personalization?.questionnaireCompleted ? 'Edit playstyle' : 'Take the quiz'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

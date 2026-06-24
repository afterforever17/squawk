import { useNavigate } from 'react-router'
import { Send, CircleCheckBig } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { useSteamConnection } from '@/steam/useSteamConnection'

function TitleRule() {
  return (
    <div className="mx-auto mt-4 flex h-0.75 w-18 overflow-hidden rounded-[3px]">
      <span className="flex-1 bg-brand-red" />
      <span className="flex-1 bg-brand-yellow" />
      <span className="flex-1 bg-brand-green" />
    </div>
  )
}

export function HomePage() {
  const navigate = useNavigate()
  const { data: connection, isLoading } = useSteamConnection()

  if (isLoading) {
    return <div className="grid min-h-full place-items-center text-muted-foreground">Loading…</div>
  }

  if (!connection?.connected) {
    return (
      <div className="grid min-h-full place-items-center px-8 py-7">
        <div className="max-w-110 text-center">
          <Send strokeWidth={1.6} className="mx-auto size-15 text-muted-foreground" />
          <h1 className="mt-4.5 font-display text-[30px] tracking-[0.5px]">Your hangar's empty</h1>
          <TitleRule />
          <p className="mx-auto mt-3.5 max-w-95 text-[15px] leading-[1.55] text-muted-foreground">
            Connect your Steam account to import your games and achievements.
          </p>
          <div className="mt-6.5">
            <button
              onClick={() => navigate('/link-steam')}
              className="inline-flex h-11 items-center justify-center gap-2.25 rounded-[11px] bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-[#5fb56e]"
            >
              <SiSteam className="size-4.5" />
              Connect Steam
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <div className="max-w-110 text-center">
        <CircleCheckBig strokeWidth={1.6} className="mx-auto size-15 text-brand-green" />
        <h1 className="mt-4.5 font-display text-[30px] tracking-[0.5px]">You're connected</h1>
        <TitleRule />
        <p className="mx-auto mt-3.5 max-w-95text-[15px] leading-[1.55] text-muted-foreground">
          Pick the games you want Squawk to track and we'll start filling your library.
        </p>
        <div className="mt-6.5">
          <button
            disabled
            className="inline-flex h-11 items-center justify-center gap-2.25 rounded-[11px] bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            Choose games
          </button>
        </div>
        {connection.externalUsername && (
          <div className="mt-4 text-[13px] text-muted-foreground">
            Connected as <strong className="text-foreground">{connection.externalUsername}</strong>
          </div>
        )}
      </div>
    </div>
  )
}

import { useNavigate } from 'react-router'
import { SiSteam } from 'react-icons/si'
import { useLinkSteam } from './useLinkSteam'

export function LinkSteamPage() {
  const navigate = useNavigate()
  const { link, isLinking, error } = useLinkSteam()

  async function handleSignIn() {
    try {
      await link()
      navigate('/')
    } catch {}
  }

  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <div className="max-w-110 text-center">
        <div className="mx-auto grid size-21 place-items-center rounded-[20px] border border-[#33506f] bg-[#1b2838] text-[#cfe0f0]">
          <SiSteam className="size-11" />
        </div>
        <h1 className="mt-4.5 font-display text-[30px] tracking-[0.5px]">
          Connect your Steam account
        </h1>
        <div className="mx-auto mt-4 flex h-0.75 w-18 overflow-hidden rounded-[3px]">
          <span className="flex-1 bg-brand-red" />
          <span className="flex-1 bg-brand-yellow" />
          <span className="flex-1 bg-brand-green" />
        </div>
        <p className="mx-auto mt-3.5 max-w-95 text-[15px] leading-[1.55] text-muted-foreground">
          You'll sign in on Steam's own page — Squawk never sees your password.
        </p>
        <div className="mt-6.5">
          <button
            onClick={handleSignIn}
            disabled={isLinking}
            className="inline-flex h-11 items-center justify-center gap-2.25 rounded-[11px] border border-[#33506f] bg-[#1b2838] px-5.5 text-[15px] font-semibold text-[#EDE6D6] transition-colors hover:bg-[#223349] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SiSteam className="size-4.5" />
            {isLinking ? 'Waiting for Steam…' : 'Sign in through Steam'}
          </button>
        </div>
        {error && (
          <p className="mx-auto mt-4 max-w-95 text-[13px] text-destructive">{error.message}</p>
        )}
        <p className="mx-auto mt-4 max-w-90 text-[12.5px] leading-normal text-muted-foreground">
          Reads your public profile, owned games, and achievements. Nothing is ever posted to Steam.
        </p>
      </div>
    </div>
  )
}

import { useAuth } from '@/auth/useAuth'
import { AuthPage } from '@/auth/AuthPage'
import { AppRouter } from '@/app/AppRouter'

export function App() {
  const { user, isLoading, unreachable, retry } = useAuth()

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>
    )
  }

  if (unreachable && !user) {
    return (
      <div className="grid min-h-screen place-items-center px-8 text-center">
        <div className="max-w-95">
          <h1 className="font-display text-[22px]">Can't reach the server</h1>
          <p className="mt-3 text-[14px] leading-[1.55] text-muted-foreground">
            Squawk can't connect right now. Check your connection and try again.
          </p>
          <button
            onClick={() => retry()}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[11px] bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-[#5fb56e]"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return user ? <AppRouter /> : <AuthPage />
}

import { useAuth } from '@/auth/useAuth'
import { AuthPage } from '@/auth/AuthPage'

function Home() {
  const { user, logout } = useAuth()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p className="font-display text-2xl">Signed in as {user?.displayName}</p>
      <button onClick={() => logout().catch(console.error)} className="text-sm text-muted-foreground underline">
        Log out
      </button>
    </div>
  )
}

export function App() {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>
    )
  }
  return user ? <Home /> : <AuthPage />
}

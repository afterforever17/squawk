import { useAuth } from '@/auth/useAuth'
import { AuthPage } from '@/auth/AuthPage'
import { AppRouter } from '@/app/AppRouter'

export function App() {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>
    )
  }
  return user ? <AppRouter /> : <AuthPage />
}

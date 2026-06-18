import { SyntheticEvent, useState } from 'react'
import { useAuth } from './useAuth'
import { ApiError } from './api'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { TabsList, TabsTrigger, Tabs } from '@renderer/components/ui/tabs'
import { Label } from '@renderer/components/ui/label'

function toCamel(key: string): string {
  return key.charAt(0).toLowerCase() + key.slice(1)
}

export function AuthForm() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const isRegister = mode === 'register'

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault()
    setError(null)
    setFieldErrors({})
    setBusy(true)
    try {
      if (isRegister) await register({ email, displayName, password })
      else await login({ email, password })
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        const mapped: Record<string, string> = {}
        for (const [key, messages] of Object.entries(err.fields)) {
          mapped[toCamel(key)] = messages[0]
        }
        setFieldErrors(mapped)
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="font-display text-4xl tracking-wide">Welcome</h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        {isRegister ? 'Create your account.' : 'Sign in to continue.'}
      </p>
      <Tabs
        value={mode}
        onValueChange={(v) => {
          setMode(v as 'login' | 'register')
          setError(null)
          setFieldErrors({})
        }}
        className="mb-5"
      >
        <TabsList className="w-full">
          <TabsTrigger value="login" className="flex-1 font-display tracking-wide">
            LOG IN
          </TabsTrigger>
          <TabsTrigger value="register" className="flex-1 font-display tracking-wide">
            REGISTER
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div
        className={`grid transition-all duration-300 ease-out ${
          isRegister ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 pb-4">
            <Label
              htmlFor="displayName"
              className="font-display text-xs tracking-widest text-muted-foreground"
            >
              DISPLAY NAME
            </Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Pilot name"
              className={fieldErrors.displayName ? 'border-destructive' : undefined}
            />
            {fieldErrors.displayName && (
              <p className="text-xs text-destructive animate-fade-in motion-reduce:animate-none">
                {fieldErrors.displayName}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="mb-3">
        <Label
          htmlFor="email"
          className="font-display text-xs tracking-widest text-muted-foreground"
        >
          EMAIL
        </Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@squawk.dev"
          autoComplete="email"
          className={`mt-2 ${fieldErrors.email ? 'border-destructive' : ''}`}
        />
        {fieldErrors.email && (
          <p className="mt-2 text-xs text-destructive animate-fade-in motion-reduce:animate-none">
            {fieldErrors.email}
          </p>
        )}
      </div>
      <div className="mb-3">
        <Label
          htmlFor="password"
          className="font-display text-xs tracking-widest text-muted-foreground"
        >
          PASSWORD
        </Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          className={`mt-2 ${fieldErrors.password ? 'border-destructive' : ''}`}
        />
        {fieldErrors.password && (
          <p className="mt-2 text-xs text-destructive animate-fade-in motion-reduce:animate-none">
            {fieldErrors.password}
          </p>
        )}
      </div>
      {error && <p className="mb-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={busy} className="mt-1 w-full font-display tracking-wide">
        {busy
          ? isRegister
            ? 'Creating account…'
            : 'Signing in…'
          : isRegister
            ? 'CREATE ACCOUNT'
            : 'LOG IN'}
      </Button>
    </form>
  )
}

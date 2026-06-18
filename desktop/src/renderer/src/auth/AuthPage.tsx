import { BrandMark } from '@/components/brand/BrandMark'
import { PaperPlane } from '@/components/brand/PaperPlane'
import { AuthForm } from './AuthForm'

export function AuthPage() {
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden flex-1 overflow-hidden bg-sidebar split:block">
        <PaperPlane className="absolute inset-0 h-full w-full animate-rise" />

        <div className="absolute left-10 top-9 flex items-center gap-3">
          <BrandMark className="h-9 w-9" />
          <span className="font-display text-3xl tracking-wide">SQUAWK</span>
        </div>
        <p className="absolute left-10 top-21 max-w-[48%] text-muted-foreground">
          Automated achievement tracking, one profile.
        </p>
        <p className="absolute bottom-9 left-10 font-display text-[13px] tracking-wide text-muted-foreground">
          STEAM IMPORT · BADGES · TECH TREES · FRIENDS
        </p>
      </aside>

      <main className="relative flex w-full items-center justify-center px-8 split:w-115 split:flex-none split:px-14">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1.5 flex-col split:flex">
          <span className="flex-1 bg-brand-red" />
          <span className="flex-1 bg-brand-yellow" />
          <span className="flex-1 bg-brand-green" />
        </div>

        <div className="w-full max-w-88 animate-fade-up">
          <AuthForm />
        </div>
      </main>
    </div>
  )
}

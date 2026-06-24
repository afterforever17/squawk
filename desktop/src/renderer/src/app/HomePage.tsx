import { useAuth } from '@/auth/useAuth'

export function HomePage() {
  const { user } = useAuth()
  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <div className="text-center">
        <h1 className="font-display text-[34px] tracking-[0.5px]">Welcome, {user?.displayName}</h1>
        <div className="mx-auto mt-4 flex h-0.75 w-18 overflow-hidden rounded-[3px]">
          <span className="flex-1 bg-brand-red" />
          <span className="flex-1 bg-brand-yellow" />
          <span className="flex-1 bg-brand-green" />
        </div>
      </div>
    </div>
  )
}

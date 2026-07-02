import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Search, Check, Trophy, Lock, RefreshCw, CircleCheckBig } from 'lucide-react'
import { useOwnedGames } from './useOwnedGames'
import { useImportGames } from './useImportGames'
import type { OwnedGame, ImportSummary } from './types'
import { Button } from '@/components/ui/button'
import { TitleRule } from '@renderer/components/brand/TitleRule'

const coverGradients = [
  'linear-gradient(150deg,#5fb56e,#28532f)',
  'linear-gradient(150deg,#edbb55,#6f5111)',
  'linear-gradient(150deg,#e76a59,#6e231a)'
]

function hours(minutes: number): string {
  return `${Math.round(minutes / 60)} h`
}

export function ImportPage() {
  const navigate = useNavigate()
  const { data: games, isLoading, isError, error, refetch } = useOwnedGames()
  const importMutation = useImportGames()

  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const sorted = (games ?? []).slice().sort((a, b) => b.playtimeMinutes - a.playtimeMinutes)
  const visible = sorted.filter((g) => g.name.toLowerCase().includes(filter.trim().toLowerCase()))
  const selectedGames = sorted.filter((g) => selected.has(g.appId))

  function toggle(appId: number): void {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(appId)) next.delete(appId)
      else next.add(appId)
      return next
    })
  }

  function selectAll(): void {
    setSelected(new Set(sorted.map((g) => g.appId)))
  }

  function clearAll(): void {
    setSelected(new Set())
  }

  function handleImport(): void {
    importMutation.mutate([...selected])
  }

  function importMore(): void {
    importMutation.reset()
    clearAll()
  }

  if (importMutation.isPending) {
    return <ImportingView games={selectedGames} />
  }

  if (importMutation.isSuccess) {
    return (
      <DoneView
        summary={importMutation.data}
        onGoToLibrary={() => navigate('/library')}
        onImportMore={importMore}
      />
    )
  }

  if (importMutation.isError) {
    return (
      <ImportErrorView
        message={importMutation.error?.message ?? 'Something went wrong. Please try again.'}
        onRetry={handleImport}
        onBack={() => importMutation.reset()}
      />
    )
  }

  const hasGames = !isLoading && !isError && sorted.length > 0

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-none border-b border-border">
        <div className="mx-auto flex max-w-350 items-center justify-between gap-5 px-8 py-5.5">
          <div>
            <h1 className="font-display text-2xl tracking-[0.4px]">Choose games to track</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Pick the games you want Squawk to import. You can add more anytime.
            </p>
          </div>
          <div className="flex flex-none gap-3">
            <Button variant="brand-outline" size="brand" onClick={() => navigate('/')}>
              Cancel
            </Button>
            {hasGames && (
              <Button
                variant="brand"
                size="brand"
                onClick={handleImport}
                disabled={selected.size === 0}
              >
                {selected.size > 0 ? `Import ${selected.size} selected` : 'Import selected'}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-350 px-8 py-5">
          {isLoading && <SkeletonGrid />}

          {isError && (
            <div className="mx-auto flex max-w-110 flex-col items-center py-12 text-center">
              <p className="text-base text-muted-foreground">
                {error?.message ?? "Couldn't load your games."}
              </p>
              <Button variant="brand" size="brand" onClick={() => refetch()} className="mt-5">
                Try again
              </Button>
            </div>
          )}

          {!isLoading && !isError && sorted.length === 0 && (
            <div className="mx-auto flex max-w-110 flex-col items-center py-12 text-center">
              <Lock strokeWidth={1.6} className="size-13.5 text-brand-yellow" />
              <h2 className="mt-4 font-display text-xl">Your Steam profile is private</h2>
              <p className="mt-2 text-base leading-[1.55] text-muted-foreground">
                Squawk can only read games from a public profile. In Steam, open Profile → Edit
                Profile → Privacy and set Game details to Public, then try again.
              </p>
              <Button variant="brand" size="brand" onClick={() => refetch()} className="mt-5">
                Try again
              </Button>
            </div>
          )}

          {hasGames && (
            <>
              <div className="mb-3.5 flex items-center gap-2">
                <div className="flex h-10 flex-1 items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 text-muted-foreground focus-within:border-ring">
                  <Search className="size-4 flex-none" />
                  <input
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filter your library"
                    className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </div>
                <button
                  onClick={selectAll}
                  className="flex-none rounded-xl px-2.25 py-1.75 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  Select all
                </button>
                <button
                  onClick={clearAll}
                  className="flex-none rounded-xl px-2.25 py-1.75 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  Clear
                </button>
                <span className="ml-1.5 flex-none text-sm text-muted-foreground">
                  {selected.size} of {sorted.length} selected
                </span>
              </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-4">
                {visible.map((game) => (
                  <GameCard
                    key={game.appId}
                    game={game}
                    selected={selected.has(game.appId)}
                    onToggle={() => toggle(game.appId)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="aspect-2/3 animate-pulse rounded-xl bg-card" />
      ))}
    </div>
  )
}

function GameCard({
  game,
  selected,
  onToggle
}: {
  game: OwnedGame
  selected: boolean
  onToggle: () => void
}) {
  const [coverFailed, setCoverFailed] = useState(false)
  const gradient = coverGradients[game.appId % coverGradients.length]
  const coverUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/library_600x900.jpg`

  return (
    <button
      onClick={onToggle}
      aria-pressed={selected}
      className={`relative aspect-2/3 overflow-hidden rounded-xl bg-card shadow-[0_2px_10px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-0.75 hover:shadow-[0_9px_24px_rgba(0,0,0,0.42)] ${
        selected ? 'ring-2 ring-primary' : ''
      }`}
    >
      <div className="absolute inset-0 grid place-items-center" style={{ background: gradient }}>
        <span className="font-display text-5xl text-[rgba(20,18,16,0.55)]">
          {game.name.charAt(0).toUpperCase()}
        </span>
      </div>

      {!coverFailed && (
        <img
          src={coverUrl}
          alt=""
          onError={() => setCoverFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {game.hasStats && (
        <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-md bg-[rgba(14,13,11,0.5)] text-brand-yellow">
          <Trophy className="size-3.5" />
        </span>
      )}

      <span
        className={`absolute right-2 top-2 grid size-6 place-items-center rounded-full border-2 transition-colors ${
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-[rgba(243,238,226,0.7)] bg-[rgba(14,13,11,0.5)] text-transparent'
        }`}
      >
        <Check className="size-3.5" />
      </span>

      <div
        className="absolute inset-x-0 bottom-0 flex flex-col gap-0.75 px-3 pb-2.75 pt-7 text-left"
        style={{
          background:
            'linear-gradient(to top, rgba(14,13,11,0.94) 26%, rgba(14,13,11,0.5) 60%, transparent)'
        }}
      >
        <span className="line-clamp-2 text-sm font-semibold leading-tight text-foreground">
          {game.name}
        </span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {hours(game.playtimeMinutes)}
        </span>
      </div>
    </button>
  )
}

function ImportRowIcon({ game }: { game: OwnedGame }) {
  const [iconFailed, setIconFailed] = useState(false)
  const iconUrl = game.iconHash
    ? `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${game.appId}/${game.iconHash}.jpg`
    : null

  return (
    <span
      className="relative grid size-10 flex-none place-items-center overflow-hidden rounded-lg font-display text-lg text-primary-foreground"
      style={{ background: coverGradients[game.appId % coverGradients.length] }}
    >
      {game.name.charAt(0).toUpperCase()}
      {iconUrl && !iconFailed && (
        <img
          src={iconUrl}
          alt=""
          onError={() => setIconFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </span>
  )
}

function ImportingView({ games }: { games: OwnedGame[] }) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-220 px-8 py-7">
        <div>
          <h1 className="font-display text-2xl tracking-[0.4px]">Importing your games</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Pulling achievements and progress for the games you picked.
          </p>
        </div>

        <div className="mt-4.5 h-2.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="animate-import-sweep h-full w-2/5 rounded-full"
            style={{
              background: 'linear-gradient(90deg, var(--brand-yellow), var(--brand-green))'
            }}
          />
        </div>
        <p className="mb-5 mt-2 text-sm text-muted-foreground">
          Importing {games.length} {games.length === 1 ? 'game' : 'games'}. This can take a moment
          for large libraries.
        </p>

        <div className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-md">
          {games.map((game) => (
            <div
              key={game.appId}
              className="flex items-center gap-3.5 border-b border-border px-4 py-2.75 last:border-b-0"
            >
              <ImportRowIcon game={game} />
              <span className="flex-1 truncate text-sm font-semibold">{game.name}</span>
              <span className="flex flex-none items-center gap-1.75 text-sm text-muted-foreground">
                <RefreshCw className="animate-import-spin size-4" />
                Importing
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function DoneView({
  summary,
  onGoToLibrary,
  onImportMore
}: {
  summary: ImportSummary
  onGoToLibrary: () => void
  onImportMore: () => void
}) {
  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <div className="w-full max-w-130 text-center">
        <CircleCheckBig strokeWidth={1.6} className="mx-auto size-15 text-brand-green" />
        <h1 className="mt-4.5 font-display text-3xl tracking-[0.5px]">Import complete</h1>
        <TitleRule className="mx-auto mt-4 w-18" />

        <div className="mt-5.5 flex flex-wrap justify-center gap-3.5">
          <Stat value={summary.gamesImported} label="Games" />
          <Stat value={summary.achievementsTotal} label="Achievements" />
          <Stat value={summary.achievementsUnlocked} label="Unlocked" accent />
          <Stat value={summary.badgesEarned} label="Badges earned" />
        </div>

        {summary.gamesSkipped > 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            {summary.gamesSkipped} {summary.gamesSkipped === 1 ? 'game was' : 'games were'} skipped
            because their details couldn't be read.
          </p>
        )}

        <div className="mt-6.5 flex flex-wrap justify-center gap-3">
          <Button variant="brand" size="brand" onClick={onGoToLibrary}>
            Go to Library
          </Button>
          <Button variant="brand-outline" size="brand" onClick={onImportMore}>
            Import more games
          </Button>
        </div>
      </div>
    </div>
  )
}

function Stat({
  value,
  label,
  accent = false
}: {
  value: number
  label: string
  accent?: boolean
}) {
  return (
    <div className="min-w-29 rounded-xl border border-border bg-secondary px-5 py-4">
      <div
        className={`font-display text-2xl leading-none tabular-nums ${accent ? 'text-brand-green' : ''}`}
      >
        {value}
      </div>
      <div className="mt-2.25 text-xs uppercase tracking-[0.6px] text-muted-foreground">
        {label}
      </div>
    </div>
  )
}

function ImportErrorView({
  message,
  onRetry,
  onBack
}: {
  message: string
  onRetry: () => void
  onBack: () => void
}) {
  return (
    <div className="grid min-h-full place-items-center px-8 py-7">
      <div className="mx-auto flex max-w-130 flex-col items-center text-center">
        <p className="text-base text-muted-foreground">{message}</p>
        <div className="mt-5 flex gap-3">
          <Button variant="brand" size="brand" onClick={onRetry}>
            Try again
          </Button>
          <Button variant="brand-outline" size="brand" onClick={onBack}>
            Back to games
          </Button>
        </div>
      </div>
    </div>
  )
}

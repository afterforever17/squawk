import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Search, ArrowUpDown, ChevronDown, Clock, Trophy, LibraryBig, Download } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TitleRule } from '@/components/brand/TitleRule'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useLibrary } from './useLibrary'
import type { LibraryGame } from './types'

const coverGradients = [
  'linear-gradient(150deg,#5fb56e,#28532f)',
  'linear-gradient(150deg,#edbb55,#6f5111)',
  'linear-gradient(150deg,#e76a59,#6e231a)'
]

function hours(minutes: number): string {
  return `${Math.round(minutes / 60)} h`
}

type SortMode = 'pct-desc' | 'pct-asc' | 'recent' | 'name' | 'play'

const sortOptions: { value: SortMode; label: string }[] = [
  { value: 'pct-desc', label: 'Completion · high to low' },
  { value: 'pct-asc', label: 'Completion · low to high' },
  { value: 'recent', label: 'Recently imported' },
  { value: 'name', label: 'Name · A to Z' },
  { value: 'play', label: 'Playtime' }
]

function pctOf(game: LibraryGame): number {
  return game.achievementsTotal > 0 ? game.achievementsUnlocked / game.achievementsTotal : -1
}

function compareGames(a: LibraryGame, b: LibraryGame, mode: SortMode): number {
  if (mode === 'pct-desc') return pctOf(b) - pctOf(a) || a.name.localeCompare(b.name)
  if (mode === 'pct-asc') {
    const pa = pctOf(a)
    const pb = pctOf(b)
    if (pa < 0 && pb < 0) return a.name.localeCompare(b.name)
    if (pa < 0) return 1
    if (pb < 0) return -1
    return pa - pb || a.name.localeCompare(b.name)
  }
  if (mode === 'recent') return b.importedAt.localeCompare(a.importedAt)
  if (mode === 'name') return a.name.localeCompare(b.name)
  return b.playtimeMinutes - a.playtimeMinutes
}

export function LibraryPage() {
  const navigate = useNavigate()
  const { data: connection, isLoading: connectionLoading } = useSteamConnection()
  const { data: games, isLoading: libraryLoading } = useLibrary()

  const [filter, setFilter] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('pct-desc')
  const [sortOpen, setSortOpen] = useState(false)

  if (connectionLoading) return <LibrarySkeleton />
  if (!connection?.connected) return <NotConnectedState onConnect={() => navigate('/link-steam')} />
  if (libraryLoading) return <LibrarySkeleton />

  const all = games ?? []
  if (all.length === 0) return <EmptyLibraryState onImport={() => navigate('/import')} />

  const query = filter.trim().toLowerCase()
  const visible = all
    .filter((game) => game.name.toLowerCase().includes(query))
    .sort((a, b) => compareGames(a, b, sortMode))

  const countLabel = query
    ? `${visible.length} of ${all.length} games`
    : `${all.length} ${all.length === 1 ? 'game' : 'games'}`
  const activeLabel = sortOptions.find((option) => option.value === sortMode)!.label

  return (
    <div className="mx-auto max-w-270 px-8 pt-6.5 pb-9">
      <div className="mb-5.5 flex items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl tracking-[0.4px]">Library</h1>
          <TitleRule className="mt-2.5 w-13.5" />
          <div className="mt-2 text-sm text-muted-foreground">{countLabel}</div>
        </div>

        <div className="flex flex-none flex-wrap items-center justify-end gap-2.5">
          <div className="flex h-10 w-55 items-center gap-2.25 rounded-xl border border-border bg-card px-3.25 text-muted-foreground focus-within:border-ring">
            <Search className="size-4 flex-none" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter your library"
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <Popover open={sortOpen} onOpenChange={setSortOpen}>
            <PopoverTrigger className="flex h-10 items-center gap-2.25 rounded-xl border border-border bg-card pl-3.5 pr-3 text-sm font-medium transition-colors hover:bg-accent">
              <ArrowUpDown className="size-4 text-muted-foreground" />
              <span>{activeLabel}</span>
              <ChevronDown
                className={`size-4 text-muted-foreground transition-transform ${sortOpen ? 'rotate-180' : ''}`}
              />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-52 p-1.5">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSortMode(option.value)
                    setSortOpen(false)
                  }}
                  className={`w-full rounded-lg px-2.75 py-2.25 text-left text-sm transition-colors hover:bg-secondary ${
                    option.value === sortMode ? 'font-semibold text-brand-green' : 'text-foreground'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(152px,1fr))] gap-4">
        {visible.length === 0 ? (
          <div className="col-span-full py-13 text-center text-sm text-muted-foreground">
            No games match “{filter}”.
          </div>
        ) : (
          visible.map((game) => <GameCard key={game.appId} game={game} />)
        )}
      </div>
    </div>
  )
}

function CompletionRing({ pct }: { pct: number }) {
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - pct / 100)
  return (
    <div className="relative size-19.5">
      <svg viewBox="0 0 72 72" className="size-full -rotate-90">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="6"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="var(--brand-green)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-lg text-foreground">
        {pct}%
      </span>
    </div>
  )
}

function GameCard({ game }: { game: LibraryGame }) {
  const [coverFailed, setCoverFailed] = useState(false)
  const gradient = coverGradients[game.appId % coverGradients.length]
  const coverUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/library_600x900.jpg`
  const hasAchievements = game.achievementsTotal > 0
  const pct = hasAchievements
    ? Math.round((game.achievementsUnlocked / game.achievementsTotal) * 100)
    : 0

  return (
    <div className="group relative aspect-2/3 overflow-hidden rounded-xl bg-card shadow-[0_2px_10px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-0.75 hover:shadow-[0_9px_24px_rgba(0,0,0,0.42)]">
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

      <div
        className="absolute inset-x-0 bottom-0 flex flex-col gap-0.75 px-3 pb-3.25 pt-7 text-left"
        style={{
          background:
            'linear-gradient(to top, rgba(14,13,11,0.94) 26%, rgba(14,13,11,0.5) 60%, transparent)'
        }}
      >
        <span className="line-clamp-2 text-sm font-semibold leading-tight text-foreground">
          {game.name}
        </span>
        {hasAchievements ? (
          <span className="font-display text-xs tabular-nums text-foreground">{pct}%</span>
        ) : (
          <span className="text-xs text-muted-foreground">No achievements</span>
        )}
      </div>

      {hasAchievements && (
        <div
          className="absolute inset-x-0 bottom-0 h-1.25"
          style={{ background: 'rgba(10,9,8,0.6)' }}
        >
          <div className="h-full bg-brand-green" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.75 px-3.5 pb-11 pt-3.5 opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100"
        style={{ background: 'rgba(13,12,10,0.55)' }}
      >
        {hasAchievements ? (
          <CompletionRing pct={pct} />
        ) : (
          <div className="text-center text-sm text-muted-foreground">
            No achievements
            <br />
            tracked yet
          </div>
        )}
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {hours(game.playtimeMinutes)}
          </span>
          {hasAchievements && (
            <span className="inline-flex items-center gap-1">
              <Trophy className="size-3" />
              {game.achievementsUnlocked}/{game.achievementsTotal}
            </span>
          )}
        </div>
        <span className="absolute inset-x-0 bottom-0 line-clamp-2 px-3 pb-3 text-left text-sm font-semibold leading-tight text-foreground">
          {game.name}
        </span>
      </div>
    </div>
  )
}

function LibrarySkeleton() {
  return (
    <div className="mx-auto max-w-270 px-8 pt-6.5 pb-9">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(152px,1fr))] gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="aspect-2/3 animate-pulse rounded-xl bg-card" />
        ))}
      </div>
    </div>
  )
}

function EmptyLibraryState({ onImport }: { onImport: () => void }) {
  return (
    <div className="grid min-h-full place-items-center px-8 py-8">
      <div className="flex max-w-108 flex-col items-center text-center">
        <LibraryBig strokeWidth={1.6} className="size-14 text-brand-yellow" />
        <h2 className="mt-4.5 font-display text-xl">Your library is empty</h2>
        <p className="mt-2.25 text-base leading-[1.55] text-muted-foreground">
          Import your Steam games to start tracking achievements and completion in Squawk.
        </p>
        <Button variant="brand" size="brand" onClick={onImport} className="mt-5.5">
          <Download className="size-5" />
          Import games
        </Button>
      </div>
    </div>
  )
}

function NotConnectedState({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="grid min-h-full place-items-center px-8 py-8">
      <div className="flex max-w-108 flex-col items-center text-center">
        <div className="grid size-21 place-items-center rounded-[20px] border border-[#33506f] bg-[#1b2838] text-[#cfe0f0]">
          <SiSteam className="size-11" />
        </div>
        <h2 className="mt-4.5 font-display text-xl">Connect Steam to build your library</h2>
        <p className="mt-2.25 text-base leading-[1.55] text-muted-foreground">
          Sign in through Steam to import your games and track achievements and completion in
          Squawk.
        </p>
        <button
          onClick={onConnect}
          className="mt-5.5 inline-flex h-11 items-center gap-2.25 rounded-xl border border-[#33506f] bg-[#1b2838] px-5.5 text-base font-semibold text-foreground transition-colors hover:bg-[#223349]"
        >
          <SiSteam className="size-5" />
          Sign in through Steam
        </button>
      </div>
    </div>
  )
}

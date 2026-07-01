import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Search,
  ArrowUpDown,
  ChevronDown,
  Clock,
  Trophy,
  LibraryBig,
  Download,
  Funnel,
  X,
  Tag
} from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TitleRule } from '@/components/brand/TitleRule'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useLibrary } from './useLibrary'
import type { LibraryGame } from './types'
import { CompletionRing } from '@/components/CompletionRing'
import { FilteredRawToggle } from '@/personalization/FilteredRawToggle'
import { usePersonalization } from '@/personalization/usePersonalization'
import type { FilterMode } from '@/personalization/types'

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

function pctOf(game: LibraryGame, filterMode: FilterMode): number {
  const total = filterMode === 'filtered' ? game.filteredTotal : game.achievementsTotal
  const unlocked = filterMode === 'filtered' ? game.filteredUnlocked : game.achievementsUnlocked
  return total > 0 ? unlocked / total : -1
}

function compareGames(
  a: LibraryGame,
  b: LibraryGame,
  mode: SortMode,
  filterMode: FilterMode
): number {
  if (mode === 'pct-desc')
    return pctOf(b, filterMode) - pctOf(a, filterMode) || a.name.localeCompare(b.name)
  if (mode === 'pct-asc') {
    const pa = pctOf(a, filterMode)
    const pb = pctOf(b, filterMode)
    if (pa < 0 && pb < 0) return a.name.localeCompare(b.name)
    if (pa < 0) return 1
    if (pb < 0) return -1
    return pa - pb || a.name.localeCompare(b.name)
  }
  if (mode === 'recent') return b.importedAt.localeCompare(a.importedAt)
  if (mode === 'name') return a.name.localeCompare(b.name)
  return b.playtimeMinutes - a.playtimeMinutes
}

function PersonalizeBanner({
  onTakeQuiz,
  onDismiss
}: {
  onTakeQuiz: () => void
  onDismiss: () => void
}) {
  return (
    <div className="mb-4.5 flex items-center gap-3.5 rounded-xl border border-brand-yellow/30 bg-brand-yellow/10 px-4 py-3.5">
      <div className="grid size-9.5 flex-none place-items-center rounded-lg bg-brand-yellow/15 text-brand-yellow">
        <Funnel className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-foreground">You're seeing raw completion</div>
        <div className="mt-0.5 text-sm leading-snug text-muted-foreground">
          Take the quick quiz to count only the achievements that matter to you.
        </div>
      </div>
      <Button
        size="brand"
        onClick={onTakeQuiz}
        className="flex-none bg-brand-yellow text-primary-foreground hover:bg-brand-yellow/90"
      >
        Take the quiz
      </Button>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        className="grid size-8 flex-none place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-brand-yellow/15 hover:text-foreground"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

export function LibraryPage() {
  const navigate = useNavigate()
  const { data: connection, isLoading: connectionLoading } = useSteamConnection()
  const { data: games, isLoading: libraryLoading } = useLibrary()
  const { data: personalization } = usePersonalization()

  const [filter, setFilter] = useState('')
  const [sortMode, setSortMode] = useState<SortMode>('pct-desc')
  const [sortOpen, setSortOpen] = useState(false)
  const [mode, setMode] = useState<FilterMode>('filtered')
  const [bannerDismissed, setBannerDismissed] = useState(false)

  if (connectionLoading) return <LibrarySkeleton />
  if (!connection?.connected) return <NotConnectedState onConnect={() => navigate('/link-steam')} />
  if (libraryLoading) return <LibrarySkeleton />

  const all = games ?? []
  if (all.length === 0) return <EmptyLibraryState onImport={() => navigate('/import')} />

  const personalized = personalization?.questionnaireCompleted ?? false
  const effectiveMode: FilterMode = personalized ? mode : 'raw'

  const query = filter.trim().toLowerCase()
  const visible = all
    .filter((game) => game.name.toLowerCase().includes(query))
    .sort((a, b) => compareGames(a, b, sortMode, effectiveMode))

  const baseCount = query
    ? `${visible.length} of ${all.length} games`
    : `${all.length} ${all.length === 1 ? 'game' : 'games'}`
  const countLabel =
    personalized && personalization?.filterPresetName
      ? `${baseCount} · ${personalization.filterPresetName} playstyle`
      : baseCount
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

          {personalized && <FilteredRawToggle mode={mode} onChange={setMode} />}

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

      {!personalized && !bannerDismissed && (
        <PersonalizeBanner
          onTakeQuiz={() => navigate('/personalize')}
          onDismiss={() => setBannerDismissed(true)}
        />
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(152px,1fr))] gap-4">
        {visible.length === 0 ? (
          <div className="col-span-full py-13 text-center text-sm text-muted-foreground">
            No games match “{filter}”.
          </div>
        ) : (
          visible.map((game) => (
            <GameCard
              key={game.appId}
              game={game}
              mode={effectiveMode}
              showCuratedPip={personalized}
              onOpen={() => navigate(`/library/${game.appId}`)}
            />
          ))
        )}
      </div>
    </div>
  )
}

function GameCard({
  game,
  mode,
  showCuratedPip,
  onOpen
}: {
  game: LibraryGame
  mode: FilterMode
  showCuratedPip: boolean
  onOpen: () => void
}) {
  const [coverFailed, setCoverFailed] = useState(false)
  const gradient = coverGradients[game.appId % coverGradients.length]
  const coverUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/library_600x900.jpg`
  const hasAchievements = game.achievementsTotal > 0
  const unlocked = mode === 'filtered' ? game.filteredUnlocked : game.achievementsUnlocked
  const total = mode === 'filtered' ? game.filteredTotal : game.achievementsTotal
  const pct = hasAchievements && total > 0 ? Math.round((unlocked / total) * 100) : 0

  return (
    <div
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
      role="button"
      tabIndex={0}
      className="group relative aspect-2/3 cursor-pointer overflow-hidden rounded-xl bg-card shadow-[0_2px_10px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-0.75 hover:shadow-[0_9px_24px_rgba(0,0,0,0.42)]"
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

      {showCuratedPip && game.isCurated && (
        <div
          title="Tag-aware (curated)"
          className="absolute right-2 top-2 grid size-6 place-items-center rounded-lg text-foreground"
          style={{ background: 'rgba(20,18,16,0.5)' }}
        >
          <Tag className="size-3.5" />
        </div>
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
              {unlocked}/{total}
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

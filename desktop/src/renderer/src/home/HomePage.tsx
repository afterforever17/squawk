import { useNavigate } from 'react-router'
import { ArrowRight, Award, Download, Gamepad2 } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { TitleRule } from '@/components/brand/TitleRule'
import { GameCard } from '@/components/GameCard'
import { BadgeMedallion } from '@/components/BadgeMedallion'
import { AchievementRow } from '@/achievements/AchievementRow'
import { useAuth } from '@/auth/useAuth'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useLibrary } from '@/library/useLibrary'
import { usePersonalization } from '@/personalization/usePersonalization'
import { useAllAchievements } from '@/achievements/useAllAchievements'
import { useBadges } from '@/badges/useBadges'
import type { Badge } from '@/badges/types'
import { HomeHero } from './HomeHero'

const JUMP_LIMIT = 6
const RECENT_LIMIT = 3

const RARITY_CLASS: Record<string, string> = {
  Common: 'text-muted-foreground',
  Uncommon: 'text-chart-5',
  Rare: 'text-brand-yellow',
  Legendary: 'text-[#F4CE74]'
}

function badgeProgress(badge: Badge): number {
  if (badge.earned) return 100
  if (badge.goal <= 0) return 0
  return Math.min(100, Math.floor((badge.current / badge.goal) * 100))
}

function closestBadge(badges: Badge[]): Badge | null {
  return (
    badges
      .filter((b) => !b.earned && b.current > 0)
      .sort((a, b) => badgeProgress(b) - badgeProgress(a) || a.name.localeCompare(b.name))[0] ??
    null
  )
}

function SectionHead({
  label,
  linkText,
  onLink
}: {
  label: string
  linkText: string
  onLink: () => void
}) {
  return (
    <div className="mb-3.5 flex items-center justify-between gap-4">
      <span className="font-display text-sm uppercase tracking-[0.7px] text-muted-foreground">
        {label}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={onLink}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
      >
        {linkText}
        <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}

function ClosestBadgePanel({
  badge,
  onOpenBadges
}: {
  badge: Badge | null
  onOpenBadges: () => void
}) {
  if (!badge) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-5 py-10 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
          <Award className="size-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          No badges in progress yet. Keep playing and importing.
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenBadges}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          Browse badges
          <ArrowRight className="size-4" />
        </Button>
      </div>
    )
  }

  const progress = badgeProgress(badge)

  return (
    <button
      onClick={onOpenBadges}
      className="flex w-full flex-col items-center gap-3 rounded-2xl border border-border bg-card px-5 py-6 text-center transition-colors hover:border-accent"
    >
      <BadgeMedallion
        glyph={badge.glyph}
        rarity={badge.rarity}
        earned={false}
        pct={progress}
        className="size-26"
      />
      <span className="font-display text-base leading-tight tracking-[0.2px]">{badge.name}</span>
      <span
        className={`text-xs font-semibold uppercase tracking-[0.7px] ${RARITY_CLASS[badge.rarity] ?? RARITY_CLASS.Common}`}
      >
        {badge.rarity}
      </span>
      <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{badge.description}</p>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-brand-green" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
        <span>Progress</span>
        <span className="tabular-nums text-foreground">
          {badge.current.toLocaleString()} of {badge.goal.toLocaleString()}
        </span>
      </div>
    </button>
  )
}

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-270 px-8 pt-6.5 pb-9">
      <div className="mb-6 h-9 w-64 animate-pulse rounded-lg bg-secondary" />
      <div className="h-44 animate-pulse rounded-2xl bg-secondary" />
    </div>
  )
}

function NotConnectedState({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
      <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-secondary text-muted-foreground">
        <SiSteam className="size-8" />
      </div>
      <h2 className="font-display text-2xl">Welcome to Squawk</h2>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Connect your Steam account to import your games and see your achievements counted honestly,
        your way.
      </p>
      <Button size="brand" onClick={onConnect} className="mt-6 gap-2">
        <SiSteam className="size-4" />
        Sign in through Steam
      </Button>
    </div>
  )
}

function EmptyState({ name, onImport }: { name?: string; onImport: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
      <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-secondary text-muted-foreground">
        <Gamepad2 className="size-8" />
      </div>
      <h2 className="font-display text-2xl">Welcome to Squawk{name ? `, ${name}` : ''}</h2>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Your account is connected. Import your games to start tracking honest, personalized
        completion.
      </p>
      <Button size="brand" onClick={onImport} className="mt-6 gap-2">
        <Download className="size-4" />
        Import games
      </Button>
    </div>
  )
}

export function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: connection, isLoading: connectionLoading } = useSteamConnection()
  const { data: games, isLoading: libraryLoading } = useLibrary()
  const { data: personalization, isLoading: personalizationLoading } = usePersonalization()
  const { data: achievements } = useAllAchievements()
  const { data: badges } = useBadges()

  const name = user?.displayName

  if (connectionLoading) return <HomeSkeleton />
  if (!connection?.connected) return <NotConnectedState onConnect={() => navigate('/link-steam')} />
  if (libraryLoading || personalizationLoading) return <HomeSkeleton />

  const all = games ?? []
  if (all.length === 0) return <EmptyState name={name} onImport={() => navigate('/import')} />

  const personalized = personalization?.questionnaireCompleted ?? false
  const mode = personalized ? 'filtered' : 'raw'

  const rawUnlocked = all.reduce((sum, g) => sum + g.achievementsUnlocked, 0)
  const rawTotal = all.reduce((sum, g) => sum + g.achievementsTotal, 0)
  const filteredUnlocked = all.reduce((sum, g) => sum + g.filteredUnlocked, 0)
  const filteredTotal = all.reduce((sum, g) => sum + g.filteredTotal, 0)

  const jump = [...all].sort((a, b) => b.playtimeMinutes - a.playtimeMinutes).slice(0, JUMP_LIMIT)

  const recent = [...(achievements ?? [])]
    .sort((a, b) => (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? ''))
    .slice(0, RECENT_LIMIT)

  const closest = closestBadge(badges ?? [])

  return (
    <div className="mx-auto max-w-270 px-8 pt-6.5 pb-9">
      <div className="mb-6 flex items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl tracking-[0.4px]">
            Welcome back{name ? `, ${name}` : ''}
          </h1>
          <TitleRule className="mt-2.5 w-13.5" />
        </div>
        <Button
          variant="brand-outline"
          onClick={() => navigate('/import')}
          className="flex-none gap-2"
        >
          <Download className="size-4" />
          Import games
        </Button>
      </div>

      <HomeHero
        personalized={personalized}
        playstyleName={personalization?.filterPresetName ?? null}
        games={all.length}
        rawUnlocked={rawUnlocked}
        rawTotal={rawTotal}
        filteredUnlocked={filteredUnlocked}
        filteredTotal={filteredTotal}
        onOpenLibrary={() => navigate('/library')}
        onPersonalize={() => navigate('/personalize')}
      />

      <div className="mt-8">
        <SectionHead
          label="Jump back in"
          linkText="Open library"
          onLink={() => navigate('/library')}
        />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(152px,1fr))] gap-4">
          {jump.map((game) => (
            <GameCard
              key={game.appId}
              game={game}
              mode={mode}
              showCuratedPip={personalized}
              onOpen={() => navigate(`/library/${game.appId}`)}
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <SectionHead
            label="Recently unlocked"
            linkText="All achievements"
            onLink={() => navigate('/achievements')}
          />
          {recent.length === 0 ? (
            <div className="rounded-xl border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
              No achievements unlocked yet.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              {recent.map((achievement) => (
                <AchievementRow
                  key={(achievement.appId ?? '') + achievement.apiName}
                  achievement={achievement}
                  showGame
                  dimmed={false}
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <SectionHead
            label="Closest badge"
            linkText="All badges"
            onLink={() => navigate('/badges')}
          />
          <ClosestBadgePanel badge={closest} onOpenBadges={() => navigate('/badges')} />
        </div>
      </div>
    </div>
  )
}

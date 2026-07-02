import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ArrowUpDown, Award, Check, ChevronDown } from 'lucide-react'
import { SiSteam } from 'react-icons/si'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { BrandBand } from '@/components/brand/BrandBand'
import { TitleRule } from '@/components/brand/TitleRule'
import { BadgeMedallion } from '@renderer/components/BadgeMedallion'
import { useSteamConnection } from '@/steam/useSteamConnection'
import { useBadges } from './useBadges'
import type { Badge, BadgeMember } from './types'

type BadgeFilter = 'all' | 'earned' | 'progress'
type BadgeSortMode = 'earned' | 'close' | 'rarity' | 'name'

const FILTER_OPTIONS: { value: BadgeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'earned', label: 'Earned' },
  { value: 'progress', label: 'In progress' }
]

const SORT_OPTIONS: Record<BadgeSortMode, string> = {
  earned: 'Earned first',
  close: 'Closest to earning',
  rarity: 'Rarity · highest first',
  name: 'Name · A to Z'
}

const RARITY_RANK: Record<string, number> = { Common: 0, Uncommon: 1, Rare: 2, Legendary: 3 }

const RARITY_CLASS: Record<string, string> = {
  Common: 'text-muted-foreground',
  Uncommon: 'text-chart-5',
  Rare: 'text-brand-yellow',
  Legendary: 'text-[#F4CE74] [text-shadow:0_0_10px_rgba(236,178,62,0.5)]'
}

const coverGradients = [
  'linear-gradient(150deg,#5fb56e,#28532f)',
  'linear-gradient(150deg,#edbb55,#6f5111)',
  'linear-gradient(150deg,#e76a59,#6e231a)'
]

function progressOf(badge: Badge): number {
  if (badge.earned) return 100
  if (badge.goal <= 0) return 0
  return Math.min(100, Math.floor((badge.current / badge.goal) * 100))
}

function notStarted(badge: Badge): boolean {
  return !badge.earned && badge.current === 0
}

function metaText(badge: Badge): string {
  if (badge.criteriaType === 'GameFullyCompleted') return `${progressOf(badge)}%`
  if (badge.criteriaType === 'GroupGamesCompleted') return `${badge.current} / ${badge.goal} games`
  return `${badge.current.toLocaleString()} / ${badge.goal.toLocaleString()}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function compareBadges(a: Badge, b: Badge, mode: BadgeSortMode): number {
  if (mode === 'earned') {
    if (a.earned !== b.earned) return a.earned ? -1 : 1
    if (a.earned) return (b.earnedAt ?? '').localeCompare(a.earnedAt ?? '')
    return progressOf(b) - progressOf(a)
  }
  if (mode === 'close') {
    if (a.earned !== b.earned) return a.earned ? 1 : -1
    return progressOf(b) - progressOf(a)
  }
  if (mode === 'rarity') {
    const byRank = (RARITY_RANK[b.rarity] ?? 0) - (RARITY_RANK[a.rarity] ?? 0)
    if (byRank !== 0) return byRank
    if (a.earned !== b.earned) return a.earned ? -1 : 1
    return progressOf(b) - progressOf(a)
  }
  return a.name.localeCompare(b.name)
}

function RarityWord({ rarity, className = '' }: { rarity: string; className?: string }) {
  return (
    <span
      className={`text-xs font-semibold uppercase tracking-[0.7px] ${RARITY_CLASS[rarity] ?? RARITY_CLASS.Common} ${className}`}
    >
      {rarity}
    </span>
  )
}

function tileMeta(badge: Badge): { text: string; earned: boolean } {
  if (badge.earned) return { text: 'Earned', earned: true }
  if (notStarted(badge)) {
    return {
      text: badge.gameOwned === false ? 'Not in your library yet' : 'Not started',
      earned: false
    }
  }
  return { text: metaText(badge), earned: false }
}

function BadgeTile({ badge, onOpen }: { badge: Badge; onOpen: () => void }) {
  const meta = tileMeta(badge)

  return (
    <button
      onClick={onOpen}
      className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-3 pb-4 pt-5 text-center transition-all hover:-translate-y-0.75 hover:border-accent hover:shadow-[0_9px_24px_rgba(0,0,0,0.42)]"
    >
      <BadgeMedallion
        glyph={badge.glyph}
        rarity={badge.rarity}
        earned={badge.earned}
        pct={progressOf(badge)}
      />
      <span className="font-display text-sm leading-tight tracking-[0.2px]">{badge.name}</span>
      <RarityWord rarity={badge.rarity} className="-mt-1.5" />
      {meta.earned ? (
        <span className="inline-flex items-center gap-1.25 text-xs font-medium tabular-nums text-brand-green">
          <Check className="size-3.25" strokeWidth={2.6} />
          {meta.text}
        </span>
      ) : (
        <span className="text-xs tabular-nums text-muted-foreground">{meta.text}</span>
      )}
    </button>
  )
}

function CoverThumb({
  appId,
  name,
  className
}: {
  appId: number
  name: string
  className: string
}) {
  const [failed, setFailed] = useState(false)
  const gradient = coverGradients[appId % coverGradients.length]

  return (
    <div
      className={`relative grid flex-none place-items-center overflow-hidden ${className}`}
      style={{ background: gradient }}
    >
      <span className="font-display text-[rgba(20,18,16,0.5)]">{name.charAt(0).toUpperCase()}</span>
      {!failed && (
        <img
          src={`https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`}
          alt=""
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  )
}

function MemberRow({ member }: { member: BadgeMember }) {
  const completed = member.owned && member.total > 0 && member.unlocked >= member.total
  const pct = member.total > 0 ? Math.floor((member.unlocked / member.total) * 100) : 0

  return (
    <div
      className={`flex items-center gap-2.75 rounded-lg border border-border bg-secondary px-2.5 py-2 ${member.owned ? '' : 'opacity-60'}`}
    >
      <CoverThumb
        appId={member.appId}
        name={member.name}
        className={`h-11 w-7.5 rounded-md text-sm ${member.owned ? '' : 'grayscale'}`}
      />
      <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">{member.name}</span>
      {completed ? (
        <span className="inline-flex flex-none items-center gap-1.25 text-xs font-semibold tabular-nums text-brand-green">
          <Check className="size-3.25" strokeWidth={2.6} />
          100%
        </span>
      ) : (
        <span className="flex-none text-xs tabular-nums text-muted-foreground">
          {member.owned ? `${pct}%` : 'Not owned'}
        </span>
      )}
    </div>
  )
}

function BadgeDetail({ badge }: { badge: Badge }) {
  const scope = badge.groupName ?? badge.gameName ?? 'Library-wide'
  const pct = progressOf(badge)

  return (
    <div className="overflow-auto px-7 pb-7 pt-8 text-center">
      <BadgeMedallion
        glyph={badge.glyph}
        rarity={badge.rarity}
        earned={badge.earned}
        pct={pct}
        className="mx-auto size-32"
      />
      <div className="mt-4.5">
        <RarityWord rarity={badge.rarity} />
        <span className="text-xs font-semibold uppercase tracking-[0.7px] text-muted-foreground">
          {' '}
          · {scope}
        </span>
      </div>
      <h2 className="mt-2 font-display text-2xl leading-tight tracking-[0.3px]">{badge.name}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{badge.description}</p>

      {badge.appId !== null && badge.gameName !== null && (
        <div
          className={`mt-5 flex items-center gap-3.25 rounded-xl border border-border bg-secondary p-3 text-left ${badge.gameOwned ? '' : 'opacity-70'}`}
        >
          <CoverThumb
            appId={badge.appId}
            name={badge.gameName}
            className={`h-16.5 w-11 rounded-lg text-xl ${badge.gameOwned ? '' : 'grayscale'}`}
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{badge.gameName}</div>
            <div className="mt-0.5 text-xs tabular-nums text-muted-foreground">
              {!badge.gameOwned
                ? 'Not in your library yet'
                : badge.criteriaType === 'GameFullyCompleted'
                  ? `Currently ${pct}% complete`
                  : `You've unlocked ${badge.current} of ${badge.goal} here`}
            </div>
          </div>
        </div>
      )}

      {badge.members && (
        <div className="mt-4.5 flex flex-col gap-2">
          {badge.members.map((member) => (
            <MemberRow key={member.appId} member={member} />
          ))}
        </div>
      )}

      {badge.earned ? (
        <div className="mt-5.5">
          <span className="inline-flex items-center gap-2 rounded-lg border border-brand-green/35 bg-brand-green/10 px-4 py-2.5 text-sm font-medium tabular-nums text-brand-green">
            <Check className="size-4" strokeWidth={2.4} />
            {badge.earnedAt ? `Earned ${formatDate(badge.earnedAt)}` : 'Earned'}
          </span>
        </div>
      ) : notStarted(badge) && badge.gameOwned === false ? (
        <p className="mt-4.5 text-sm text-muted-foreground">
          Progress begins once it's in your library.
        </p>
      ) : (
        <div className="mt-5.5">
          <div className="h-2.75 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-brand-green" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2.25 flex items-center justify-between text-sm tabular-nums text-muted-foreground">
            <span>Progress</span>
            <span>
              <b className="font-semibold text-foreground">{metaText(badge)}</b>
              {badge.criteriaType !== 'GameFullyCompleted' && ` · ${pct}%`}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function NotConnectedState({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="grid place-items-center px-6 py-15">
      <div className="max-w-110 text-center">
        <div
          className="mx-auto mb-5.5 grid size-26 place-items-center rounded-full border-2 border-dashed border-border text-muted-foreground"
          style={{ background: 'radial-gradient(circle at 36% 30%, #423d35, #2a2722)' }}
        >
          <Award strokeWidth={1.6} className="size-10" />
        </div>
        <h2 className="font-display text-2xl tracking-[0.3px]">Earn badges as you play</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Every badge below exists for all players. Connect your Steam account and import your games
          to start filling them in. They unlock on their own as you hit each milestone.
        </p>
        <Button variant="brand" size="brand" className="mt-5.5" onClick={onConnect}>
          <SiSteam className="size-4.5" />
          Sign in through Steam
        </Button>
      </div>
    </div>
  )
}

function BadgesSkeleton() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-52 animate-pulse rounded-2xl border border-border bg-card" />
      ))}
    </div>
  )
}

export function BadgesPage() {
  const navigate = useNavigate()
  const { data: connection, isLoading: connectionLoading } = useSteamConnection()
  const { data: badges, isLoading: badgesLoading } = useBadges()

  const [filter, setFilter] = useState<BadgeFilter>('all')
  const [sortMode, setSortMode] = useState<BadgeSortMode>('earned')
  const [sortOpen, setSortOpen] = useState(false)
  const [detail, setDetail] = useState<Badge | null>(null)

  const location = useLocation()

  useEffect(() => {
    const badgeId = (location.state as { badgeId?: number } | null)?.badgeId
    if (badgeId == null) return
    const target = (badges ?? []).find((b) => b.id === badgeId)
    if (target) setDetail(target)
  }, [location.key, badges])

  const all = badges ?? []
  const earnedCount = all.filter((b) => b.earned).length

  const visible = all
    .filter((b) => {
      if (filter === 'earned') return b.earned
      if (filter === 'progress') return !b.earned && b.current > 0
      return true
    })
    .slice()
    .sort((a, b) => compareBadges(a, b, sortMode))

  const tally = (['Legendary', 'Rare', 'Uncommon', 'Common'] as const)
    .map((rarity) => {
      const n = all.filter((b) => b.earned && b.rarity === rarity).length
      return n > 0 ? `${n} ${rarity}` : null
    })
    .filter(Boolean)
    .join(' · ')

  const notConnected = !connectionLoading && !connection?.connected
  const loading = connectionLoading || badgesLoading

  return (
    <div className="mx-auto max-w-270 px-8 pt-6.5 pb-9">
      <div className="mb-5.5 flex items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-3xl tracking-[0.4px]">Badges</h1>
          <TitleRule className="mt-2.5 w-13.5" />
          {!notConnected && !loading && (
            <>
              <div className="mt-2 text-sm tabular-nums text-foreground">
                <b className="font-display font-normal text-brand-yellow">{earnedCount}</b> of{' '}
                {all.length} badges earned
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {tally || 'Keep playing to earn your first badge.'}
              </div>
            </>
          )}
        </div>

        {!notConnected && !loading && all.length > 0 && (
          <div className="flex flex-none flex-wrap items-center justify-end gap-2.5">
            <div className="inline-flex h-10 flex-none items-center gap-0.75 rounded-xl border border-border bg-card p-0.75">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={`inline-flex h-full items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                    filter === option.value
                      ? 'bg-secondary font-semibold text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <Popover open={sortOpen} onOpenChange={setSortOpen}>
              <PopoverTrigger className="flex h-10 items-center gap-2.25 rounded-xl border border-border bg-card pl-3.5 pr-3 text-sm font-medium transition-colors hover:bg-accent">
                <ArrowUpDown className="size-4 text-muted-foreground" />
                <span>{SORT_OPTIONS[sortMode]}</span>
                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform ${sortOpen ? 'rotate-180' : ''}`}
                />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-1.5">
                {(Object.keys(SORT_OPTIONS) as BadgeSortMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      setSortMode(mode)
                      setSortOpen(false)
                    }}
                    className={`w-full rounded-lg px-2.75 py-2.25 text-left text-sm transition-colors hover:bg-secondary ${
                      mode === sortMode ? 'font-semibold text-brand-green' : 'text-foreground'
                    }`}
                  >
                    {SORT_OPTIONS[mode]}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
          </div>
        )}
      </div>

      {notConnected ? (
        <NotConnectedState onConnect={() => navigate('/link-steam')} />
      ) : loading ? (
        <BadgesSkeleton />
      ) : all.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          No badges are defined yet.
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-4">
          {visible.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
              No badges match this filter.
            </div>
          ) : (
            visible.map((badge) => (
              <BadgeTile key={badge.id} badge={badge} onOpen={() => setDetail(badge)} />
            ))
          )}
        </div>
      )}

      <Dialog open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent
          aria-describedby={undefined}
          className="w-[min(440px,94vw)] max-w-none flex-col overflow-hidden p-0 max-h-[90vh]"
        >
          <BrandBand />
          <DialogTitle className="sr-only">{detail?.name ?? 'Badge'}</DialogTitle>
          {detail && <BadgeDetail badge={detail} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

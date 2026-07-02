import { useState } from 'react'
import { Clock, Trophy, Tag } from 'lucide-react'
import { CompletionRing } from '@/components/CompletionRing'
import type { LibraryGame } from '@/library/types'
import type { FilterMode } from '@/personalization/types'

const coverGradients = [
  'linear-gradient(150deg,#5fb56e,#28532f)',
  'linear-gradient(150deg,#edbb55,#6f5111)',
  'linear-gradient(150deg,#e76a59,#6e231a)'
]

function hours(minutes: number): string {
  return `${Math.round(minutes / 60)} h`
}

export function GameCard({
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

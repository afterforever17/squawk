import { useNavigate, useParams } from 'react-router'
import { useState } from 'react'
import { ChevronLeft, Trophy, ShieldCheck, TrophyIcon, Funnel, Info } from 'lucide-react'
import { BrandBand } from '@/components/brand/BrandBand'
import { CompletionRing } from '@/components/CompletionRing'
import { AchievementList, type AchSortMode } from './AchievementList'
import { useGameAchievements } from './useGameAchievements'
import { usePersonalization } from '@/personalization/usePersonalization'
import type { FilterMode } from '@/personalization/types'
import type { GameAchievements } from './types'

const coverGradients = [
  'linear-gradient(150deg,#5fb56e,#28532f)',
  'linear-gradient(150deg,#edbb55,#6f5111)',
  'linear-gradient(150deg,#e76a59,#6e231a)'
]

const GAME_SORT_MODES: AchSortMode[] = [
  'unlocked',
  'locked',
  'rare-desc',
  'rare-asc',
  'recent',
  'name'
]

function hours(minutes: number): string {
  return `${Math.round(minutes / 60)} h`
}

function BackToLibrary({ onBack }: { onBack: () => void }) {
  return (
    <button
      onClick={onBack}
      className="mb-4 inline-flex h-8.5 items-center gap-1.75 rounded-lg border border-border bg-transparent pl-2.25 pr-3.25 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
    >
      <ChevronLeft className="size-4" />
      Library
    </button>
  )
}

function DetailCover({ appId, name }: { appId: number; name: string }) {
  const [failed, setFailed] = useState(false)
  const gradient = coverGradients[appId % coverGradients.length]
  const coverUrl = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`
  return (
    <div
      className="relative grid h-39 w-26 flex-none place-items-center overflow-hidden rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
      style={{ background: gradient }}
    >
      <span className="font-display text-5xl text-[rgba(20,18,16,0.5)]">
        {name.charAt(0).toUpperCase()}
      </span>
      {!failed && (
        <img
          src={coverUrl}
          alt=""
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  )
}

function DetailHeader({
  game,
  mode,
  showMode
}: {
  game: GameAchievements
  mode: FilterMode
  showMode: boolean
}) {
  const hasAchievements = game.achievementsTotal > 0
  const counted = game.achievements.filter((a) => a.counted)
  const unlocked =
    mode === 'filtered' ? counted.filter((a) => a.isUnlocked).length : game.achievementsUnlocked
  const total = mode === 'filtered' ? counted.length : game.achievementsTotal
  const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0

  return (
    <div className="relative flex items-center gap-5.5 overflow-hidden rounded-2xl border border-border bg-card p-5.5">
      <div className="absolute inset-x-0 top-0 flex h-0.75">
        <span className="flex-1 bg-brand-red" />
        <span className="flex-1 bg-brand-yellow" />
        <span className="flex-1 bg-brand-green" />
      </div>

      <DetailCover appId={game.appId} name={game.name} />

      <div className="min-w-0 flex-1">
        <h1 className="font-display text-3xl leading-tight tracking-[0.3px]">{game.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2.75 text-sm text-muted-foreground">
          {game.isCurated && (
            <span className="inline-flex h-6.25 items-center gap-1.5 rounded-full border border-brand-yellow/30 bg-brand-yellow/10 px-2.75 text-xs font-semibold text-brand-yellow">
              <ShieldCheck className="size-3.25" />
              Curated
            </span>
          )}
          <span>
            <b className="font-semibold tabular-nums text-foreground">
              {hours(game.playtimeMinutes)}
            </b>{' '}
            played
          </span>
          {hasAchievements && (
            <>
              <span className="size-0.75 flex-none rounded-full bg-muted-foreground opacity-60" />
              <span>
                <b className="font-semibold tabular-nums text-foreground">{unlocked}</b> of{' '}
                <b className="font-semibold tabular-nums text-foreground">{total}</b>{' '}
                {mode === 'filtered' ? 'counted' : 'unlocked'}
              </span>
            </>
          )}
        </div>
      </div>

      {hasAchievements ? (
        <div className="flex flex-none flex-col items-center gap-2.25">
          <CompletionRing pct={pct} className="size-27" labelClassName="text-2xl" />
          {showMode && (
            <span
              className={`font-display text-[9px] tracking-[1.5px] ${mode === 'filtered' ? 'text-brand-green' : 'text-muted-foreground'}`}
            >
              {mode === 'filtered' ? 'FILTERED' : 'RAW'}
            </span>
          )}
          <span className="text-sm tabular-nums text-muted-foreground">
            {unlocked} / {total}
          </span>
        </div>
      ) : (
        <div className="grid size-27 flex-none place-items-center rounded-full border-2 border-dashed border-border text-muted-foreground">
          <TrophyIcon strokeWidth={1.6} className="size-9" />
        </div>
      )}
    </div>
  )
}

function NoAchievements() {
  return (
    <div className="mt-6.5 rounded-xl border border-border bg-card px-6 py-10 text-center text-base leading-relaxed text-muted-foreground">
      <Trophy strokeWidth={1.6} className="mx-auto mb-3 size-10" />
      <div>
        This game doesn’t publish achievements on Steam, so there’s nothing to track here.
        <br />
        It still counts toward your playtime and library.
      </div>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-270 px-8 pt-6 pb-10">
      <div className="h-49 animate-pulse rounded-2xl bg-card" />
      <div className="mt-6.5 h-96 animate-pulse rounded-xl bg-card" />
    </div>
  )
}

export function GameAchievementsPage() {
  const navigate = useNavigate()
  const params = useParams()
  const appId = Number(params.appId)
  const { data: game, isLoading, isError } = useGameAchievements(appId)
  const { data: personalization } = usePersonalization()
  const [mode, setMode] = useState<FilterMode>('filtered')

  const goBack = () => navigate('/library')

  if (isLoading) return <DetailSkeleton />
  if (isError || !game) {
    return (
      <div className="mx-auto max-w-270 px-8 pt-6 pb-10">
        <BackToLibrary onBack={goBack} />
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          We couldn’t load this game’s achievements. It may not be in your library yet.
        </div>
      </div>
    )
  }

  const personalized = personalization?.questionnaireCompleted ?? false
  const effectiveMode: FilterMode = personalized ? mode : 'raw'
  const hiddenCount = game.achievementsTotal - game.achievements.filter((a) => a.counted).length
  const playstyleLabel = personalization?.filterPresetName ?? 'custom'

  const filterNote =
    personalized && (effectiveMode === 'raw' || hiddenCount > 0) ? (
      <div className="mb-3.5 flex items-center gap-1.75 text-xs text-muted-foreground">
        {effectiveMode === 'filtered' ? (
          <>
            <Funnel className="size-3.5 flex-none text-brand-green" />
            <span>
              <b className="font-semibold text-foreground">
                {hiddenCount} {hiddenCount === 1 ? 'achievement' : 'achievements'} hidden
              </b>{' '}
              by your {playstyleLabel} playstyle. They don't count for or against you.
            </span>
          </>
        ) : (
          <>
            <Info className="size-3.5 flex-none" />
            <span>
              Showing your raw count: all {game.achievementsTotal} achievements, including ones you
              can't earn.
            </span>
          </>
        )}
      </div>
    ) : undefined

  return (
    <div className="mx-auto max-w-270 px-8 pt-6 pb-10">
      <BackToLibrary onBack={goBack} />
      <DetailHeader game={game} mode={effectiveMode} showMode={personalized} />

      {game.achievementsTotal === 0 ? (
        <NoAchievements />
      ) : (
        <div className="mt-6.5">
          <AchievementList
            achievements={game.achievements}
            sortModes={GAME_SORT_MODES}
            defaultSort="unlocked"
            showGame={false}
            filterPlaceholder="Filter achievements"
            filterToggle={personalized ? { mode, onChange: setMode } : undefined}
            label="Achievements"
            note={filterNote}
          />
        </div>
      )}
    </div>
  )
}

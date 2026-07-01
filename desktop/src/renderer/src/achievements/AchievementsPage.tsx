import { Trophy } from 'lucide-react'
import { TitleRule } from '@/components/brand/TitleRule'
import { AchievementList, type AchSortMode } from './AchievementList'
import { useAllAchievements } from './useAllAchievements'
import { usePersonalization } from '@/personalization/usePersonalization'
import type { FilterMode } from '@/personalization/types'
import { useState } from 'react'

const LIBRARY_WIDE_SORT_MODES: AchSortMode[] = ['rare-desc', 'rare-asc', 'recent', 'name', 'game']

function AchievementsSkeleton() {
  return (
    <div className="mx-auto max-w-270 px-8 pt-6 pb-10">
      <div className="h-96 animate-pulse rounded-xl bg-card" />
    </div>
  )
}

function EmptyAchievements() {
  return (
    <div className="grid min-h-full place-items-center px-8 py-8">
      <div className="flex max-w-108 flex-col items-center text-center">
        <Trophy strokeWidth={1.6} className="size-14 text-brand-yellow" />
        <h2 className="mt-4.5 font-display text-xl">No achievements yet</h2>
        <p className="mt-2.25 text-base leading-[1.55] text-muted-foreground">
          Import your Steam games and unlock achievements — your rarest ones will show up here,
          across every game.
        </p>
      </div>
    </div>
  )
}

export function AchievementsPage() {
  const { data: achievements, isLoading } = useAllAchievements()
  const { data: personalization } = usePersonalization()
  const [mode, setMode] = useState<FilterMode>('filtered')

  if (isLoading) return <AchievementsSkeleton />

  const all = achievements ?? []
  if (all.length === 0) return <EmptyAchievements />

  const personalized = personalization?.questionnaireCompleted ?? false
  const gameCount = new Set(all.map((a) => a.gameName)).size
  const countLabel = `${all.length} unlocked across ${gameCount} ${gameCount === 1 ? 'game' : 'games'}`

  return (
    <div className="mx-auto max-w-270 px-8 pt-6 pb-10">
      <div className="mb-5.5">
        <h1 className="font-display text-3xl tracking-[0.4px]">Achievements</h1>
        <TitleRule className="mt-2.5 w-13.5" />
        <div className="mt-2 text-sm text-muted-foreground">{countLabel}</div>
      </div>

      <AchievementList
        achievements={all}
        sortModes={LIBRARY_WIDE_SORT_MODES}
        defaultSort="rare-desc"
        showGame
        filterPlaceholder="Filter achievements"
        filterToggle={personalized ? { mode, onChange: setMode } : undefined}
        label="Your rarest unlocks"
      />
    </div>
  )
}

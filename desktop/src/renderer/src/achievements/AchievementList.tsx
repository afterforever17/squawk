import { ReactNode, useState } from 'react'
import { Search, ArrowUpDown, ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { AchievementRow } from './AchievementRow'
import { FilteredRawToggle } from '@/personalization/FilteredRawToggle'
import type { Achievement } from './types'
import type { FilterMode } from '@/personalization/types'

export type AchSortMode =
  | 'unlocked'
  | 'locked'
  | 'rare-desc'
  | 'rare-asc'
  | 'recent'
  | 'name'
  | 'game'

export const ACH_SORT_OPTIONS: Record<AchSortMode, string> = {
  unlocked: 'Unlocked first',
  locked: 'Locked first',
  'rare-desc': 'Rarity · rarest first',
  'rare-asc': 'Rarity · most common',
  recent: 'Recently unlocked',
  name: 'Name · A to Z',
  game: 'By game'
}

function rarityValue(a: Achievement): number {
  return a.globalUnlockPercent ?? 101
}

function byRarityThenName(a: Achievement, b: Achievement): number {
  return rarityValue(a) - rarityValue(b) || a.displayName.localeCompare(b.displayName)
}

function compareAchievements(a: Achievement, b: Achievement, mode: AchSortMode): number {
  if (mode === 'unlocked')
    return a.isUnlocked === b.isUnlocked ? byRarityThenName(a, b) : a.isUnlocked ? -1 : 1
  if (mode === 'locked')
    return a.isUnlocked === b.isUnlocked ? byRarityThenName(a, b) : a.isUnlocked ? 1 : -1
  if (mode === 'rare-desc') return byRarityThenName(a, b)
  if (mode === 'rare-asc')
    return rarityValue(b) - rarityValue(a) || a.displayName.localeCompare(b.displayName)
  if (mode === 'recent') return (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '')
  if (mode === 'name') return a.displayName.localeCompare(b.displayName)
  return (a.gameName ?? '').localeCompare(b.gameName ?? '') || byRarityThenName(a, b)
}

export function AchievementList({
  achievements,
  sortModes,
  defaultSort,
  showGame,
  filterPlaceholder,
  filterToggle,
  label,
  note
}: {
  achievements: Achievement[]
  sortModes: AchSortMode[]
  defaultSort: AchSortMode
  showGame: boolean
  filterPlaceholder: string
  filterToggle?: { mode: FilterMode; onChange: (mode: FilterMode) => void }
  label?: string
  note?: ReactNode
}) {
  const [filter, setFilter] = useState('')
  const [sortMode, setSortMode] = useState<AchSortMode>(defaultSort)
  const [sortOpen, setSortOpen] = useState(false)

  const query = filter.trim().toLowerCase()
  const visible = achievements
    .filter(
      (a) =>
        a.displayName.toLowerCase().includes(query) ||
        (showGame && (a.gameName ?? '').toLowerCase().includes(query))
    )
    .sort((a, b) => compareAchievements(a, b, sortMode))

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center justify-end gap-2.5">
        {label && <span className="mr-auto font-display text-base tracking-[0.4px]">{label}</span>}
        {filterToggle && (
          <FilteredRawToggle mode={filterToggle.mode} onChange={filterToggle.onChange} />
        )}
        <div className="flex h-10 w-56 items-center gap-2.25 rounded-xl border border-border bg-card px-3.25 text-muted-foreground focus-within:border-ring">
          <Search className="size-4 flex-none" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={filterPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <Popover open={sortOpen} onOpenChange={setSortOpen}>
          <PopoverTrigger className="flex h-10 items-center gap-2.25 rounded-xl border border-border bg-card pl-3.5 pr-3 text-sm font-medium transition-colors hover:bg-accent">
            <ArrowUpDown className="size-4 text-muted-foreground" />
            <span>{ACH_SORT_OPTIONS[sortMode]}</span>
            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform ${sortOpen ? 'rotate-180' : ''}`}
            />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-1.5">
            {sortModes.map((mode) => (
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
                {ACH_SORT_OPTIONS[mode]}
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      {note}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {visible.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            No achievements match “{filter}”.
          </div>
        ) : (
          visible.map((a) => (
            <AchievementRow
              key={(a.appId ?? '') + a.apiName}
              achievement={a}
              showGame={showGame}
              dimmed={filterToggle?.mode === 'filtered' && !a.counted}
            />
          ))
        )}
      </div>
    </>
  )
}

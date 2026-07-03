import { useState } from 'react'
import { Check, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GameCover } from './GameCover'
import { SectionRule } from './SectionRule'
import { useAddGame, useAdminCatalogue } from './useAdmin'
import type { AdminGame } from './types'

function GamePills({ game }: { game: AdminGame }) {
  const untagged = game.achievementCount - game.taggedCount

  return (
    <div className="flex flex-none items-center gap-3">
      {game.isCurated && untagged > 0 && (
        <span className="inline-flex items-center rounded-full border border-brand-yellow/30 bg-brand-yellow/10 px-2.75 py-1 text-xs font-semibold uppercase tracking-[0.7px] text-brand-yellow">
          {untagged} untagged
        </span>
      )}
      {game.isCurated ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-green/35 bg-brand-green/10 px-2.75 py-1 text-xs font-semibold uppercase tracking-[0.7px] text-brand-green">
          <Check className="size-2.75" strokeWidth={2.6} />
          Curated
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.75 py-1 text-xs font-semibold uppercase tracking-[0.7px] text-muted-foreground">
          Not curated
        </span>
      )}
      <ChevronRight className="size-4.5 flex-none text-muted-foreground" strokeWidth={2} />
    </div>
  )
}

export function CurationList({ onOpen }: { onOpen: (appId: number) => void }) {
  const { data: games, isPending, isError } = useAdminCatalogue()
  const addGame = useAddGame()
  const [appIdInput, setAppIdInput] = useState('')

  const parsed = parseInt(appIdInput, 10)
  const canAdd = Number.isFinite(parsed) && parsed > 0 && !addGame.isPending

  const submit = () => {
    if (!canAdd) return
    addGame.mutate(parsed, { onSuccess: () => setAppIdInput('') })
  }

  return (
    <>
      <div className="mt-5.5 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <span className="flex-none font-display text-sm tracking-wide">Add game to catalogue</span>
        <div className="flex h-9.5 min-w-50 flex-1 items-center rounded-xl border border-input bg-secondary px-3 transition-colors focus-within:border-ring">
          <input
            value={appIdInput}
            onChange={(e) => setAppIdInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="App id, e.g. 1551360"
            className="w-full bg-transparent text-sm tabular-nums text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Button variant="brand" size="brand" disabled={!canAdd} onClick={submit}>
          <Plus className="size-4" />
          {addGame.isPending ? 'Adding' : 'Add game'}
        </Button>
        <p className="basis-full text-xs text-muted-foreground">
          Fetches the game and its achievement list into the shared catalogue as reference data.
          Nobody needs to own it.
        </p>
        {addGame.isError && (
          <p className="basis-full text-xs text-destructive">{addGame.error.message}</p>
        )}
      </div>

      <SectionRule label="Catalogue" />

      {isPending ? (
        <p className="text-sm text-muted-foreground">Loading the catalogue</p>
      ) : isError || !games ? (
        <p className="text-sm text-destructive">
          Couldn't load the catalogue. Try again in a moment.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {games.map((game) => (
            <button
              key={game.appId}
              onClick={() => onOpen(game.appId)}
              className="flex w-full items-center gap-4 border-t border-border p-4 text-left transition-colors first:border-t-0 hover:bg-[rgba(255,255,255,0.02)]"
            >
              <GameCover appId={game.appId} name={game.name} className="h-13.5 w-9 rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{game.name}</div>
                <div className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                  {game.achievementCount === 0
                    ? 'No achievements or reference row only'
                    : `${game.achievementCount} achievements · ${game.taggedCount} tagged`}
                </div>
              </div>
              <GamePills game={game} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}

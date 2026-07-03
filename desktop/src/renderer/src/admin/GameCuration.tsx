import { useState } from 'react'
import { ArrowLeft, Check, EyeOff, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GameCover } from './GameCover'
import { SectionRule } from './SectionRule'
import { useAdminGame, useSetCurated, useSetDescription, useToggleTag } from './useAdmin'
import type { AdminAchievement } from './types'

function steamImage(url: string): string {
  const marker = '/steamcommunity/'
  const i = url.indexOf(marker)
  return i < 0 ? url : `https://cdn.cloudflare.steamstatic.com${url.slice(i)}`
}

function AdminAchievementIcon({ achievement }: { achievement: AdminAchievement }) {
  const [failed, setFailed] = useState(false)
  const src = achievement.iconUrl ? steamImage(achievement.iconUrl) : null
  const showImage = !!src && !failed

  return (
    <div className="relative size-12 flex-none self-start overflow-hidden rounded-xl">
      {showImage ? (
        <img src={src!} alt="" onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        <div
          className="grid size-full place-items-center"
          style={{ background: 'linear-gradient(140deg,#8a6fd1,#3a2a6b)' }}
        >
          <span className="font-display text-base text-[rgba(20,18,16,0.74)]">
            {achievement.displayName.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  )
}

function TagChip({
  label,
  on,
  disabled,
  onToggle
}: {
  label: string
  on: boolean
  disabled: boolean
  onToggle: () => void
}) {
  const tone = !on
    ? 'border-border text-muted-foreground hover:text-foreground'
    : label === 'unobtainable'
      ? 'border-destructive/40 bg-destructive/10 text-destructive'
      : 'border-brand-green/40 bg-brand-green/15 text-brand-green'

  return (
    <button
      disabled={disabled}
      onClick={onToggle}
      className={`inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${tone}`}
    >
      {on && <Check className="size-2.5" strokeWidth={2.8} />}
      {label}
    </button>
  )
}

function AchievementCurationRow({
  achievement,
  vocabulary,
  appId
}: {
  achievement: AdminAchievement
  vocabulary: string[]
  appId: number
}) {
  const toggleTag = useToggleTag(appId)
  const setDescription = useSetDescription(appId)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  return (
    <div className="flex items-start gap-4 border-t border-border p-4 first:border-t-0">
      <AdminAchievementIcon achievement={achievement} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3.5">
          <div className="text-sm font-semibold leading-tight">{achievement.displayName}</div>
          {achievement.isHidden && (
            <span className="inline-flex flex-none items-center gap-1 text-xs font-semibold uppercase tracking-[0.7px] text-brand-yellow">
              <EyeOff className="size-3" strokeWidth={2.2} />
              Hidden
            </span>
          )}
        </div>

        {achievement.description ? (
          <p className="mt-1 text-sm leading-snug text-muted-foreground">
            {achievement.description}
            {achievement.isHidden && (
              <span className="ml-1.5 text-xs opacity-75">Description added by an admin</span>
            )}
          </p>
        ) : achievement.isHidden ? (
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm italic text-muted-foreground">
            <EyeOff className="size-3.5" strokeWidth={2} />
            Hidden achievement
          </p>
        ) : null}

        {editing && (
          <div className="mt-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="The real description, in plain words"
              className="min-h-15 w-full resize-y rounded-xl border border-input bg-secondary p-3 text-sm leading-snug text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
            />
            <div className="mt-2 flex items-center gap-2">
              <Button
                variant="brand"
                size="sm"
                disabled={setDescription.isPending}
                onClick={() =>
                  setDescription.mutate(
                    { achievementId: achievement.id, description: draft },
                    { onSuccess: () => setEditing(false) }
                  )
                }
              >
                Save
              </Button>
              <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <span className="ml-auto text-xs text-muted-foreground">
                Shown to every player. Survives sync.
              </span>
            </div>
            {setDescription.isError && (
              <p className="mt-1.5 text-xs text-destructive">{setDescription.error.message}</p>
            )}
          </div>
        )}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {vocabulary.map((label) => {
              const on = achievement.tags.includes(label)
              return (
                <TagChip
                  key={label}
                  label={label}
                  on={on}
                  disabled={toggleTag.isPending}
                  onToggle={() =>
                    toggleTag.mutate({ achievementId: achievement.id, label, enabled: !on })
                  }
                />
              )
            })}
          </div>
          {achievement.isHidden && !editing && (
            <button
              onClick={() => {
                setDraft(achievement.description ?? '')
                setEditing(true)
              }}
              className="inline-flex flex-none items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <Pencil className="size-3" strokeWidth={2.2} />
              Edit description
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function GameCuration({ appId, onBack }: { appId: number; onBack: () => void }) {
  const { data: game, isPending, isError } = useAdminGame(appId)
  const setCurated = useSetCurated(appId)

  return (
    <>
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" strokeWidth={2.2} />
        Back to catalogue
      </button>

      {isPending ? (
        <p className="text-sm text-muted-foreground">Loading the game</p>
      ) : isError || !game ? (
        <p className="text-sm text-destructive">Couldn't load this game. Go back and try again.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4.5">
            <GameCover appId={game.appId} name={game.name} className="h-24 w-16 rounded-xl" />
            <div className="min-w-55 flex-1">
              <h1 className="font-display text-2xl tracking-wide">{game.name}</h1>
              <p className="mt-1.5 text-sm tabular-nums text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {game.achievements.filter((a) => a.tags.length > 0).length}
                </span>{' '}
                of <span className="font-semibold text-foreground">{game.achievements.length}</span>{' '}
                achievements tagged
              </p>
            </div>
            <CurateControl game={game} setCurated={setCurated} />
          </div>

          <SectionRule label="Achievements" />

          {game.achievements.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This game has no achievements in the catalogue yet.
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {game.achievements.map((a) => (
                <AchievementCurationRow
                  key={a.id}
                  achievement={a}
                  vocabulary={game.vocabulary}
                  appId={appId}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}

function CurateControl({
  game,
  setCurated
}: {
  game: { appId: number; isCurated: boolean; achievements: AdminAchievement[] }
  setCurated: ReturnType<typeof useSetCurated>
}) {
  const untagged = game.achievements.filter((a) => a.tags.length === 0).length

  return (
    <div className="flex flex-none flex-col items-end gap-1.5">
      {game.isCurated ? (
        <Button
          variant="outline"
          size="brand"
          disabled={setCurated.isPending}
          onClick={() => setCurated.mutate({ appId: game.appId, isCurated: false })}
        >
          Remove curated mark
        </Button>
      ) : (
        <Button
          variant="brand"
          size="brand"
          disabled={untagged > 0 || setCurated.isPending}
          onClick={() => setCurated.mutate({ appId: game.appId, isCurated: true })}
        >
          <Check className="size-4" />
          Mark as curated
        </Button>
      )}
      <span className="text-xs text-muted-foreground">
        {untagged === 0
          ? 'Every achievement is tagged'
          : untagged === 1
            ? '1 achievement still needs a tag'
            : `${untagged} achievements still need a tag`}
      </span>
      {setCurated.isError && (
        <span className="text-xs text-destructive">{setCurated.error.message}</span>
      )}
    </div>
  )
}

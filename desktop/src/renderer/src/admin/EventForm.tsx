import { useState } from 'react'
import { ArrowLeft, Check, Gamepad2, Layers, Medal, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TitleRule } from '@/components/brand/TitleRule'
import { BadgeMedallion } from '@/components/BadgeMedallion'
import { RARITY_CLASS } from '@/lib/rarity'
import type { CommunityEvent } from '@/events/types'
import { useAdminCatalogue, useCreateEvent, useGameGroups, useUpdateEvent } from './useAdmin'
import { SectionRule } from './SectionRule'
import type { SaveEventPayload } from './types'

const RARITIES = ['Common', 'Uncommon', 'Rare', 'Legendary']
const GLYPH_OPTIONS = ['medal', 'trophy', 'crown', 'flame', 'star', 'sparkles', 'target', 'gem']

type Theme = 'all' | 'game' | 'group'

const THEMES: { key: Theme; label: string; sub: string; icon: LucideIcon }[] = [
  { key: 'all', label: 'All games', sub: 'Any unlock counts', icon: Layers },
  { key: 'game', label: 'Single game', sub: 'One game from the catalogue', icon: Gamepad2 },
  { key: 'group', label: 'Franchise', sub: 'A whole series counts', icon: Medal }
]

const inputCls =
  'h-10 w-full rounded-xl border border-input bg-secondary px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring disabled:opacity-50'

function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function Field({
  label,
  optional,
  note,
  full,
  children
}: {
  label: string
  optional?: boolean
  note?: string
  full?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${full ? 'col-span-2' : ''}`}>
      <label className="text-xs font-semibold uppercase tracking-[0.6px] text-muted-foreground">
        {label}
        {optional && (
          <span className="ml-1 font-medium normal-case tracking-normal opacity-80">
            (optional)
          </span>
        )}
      </label>
      {children}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

export function EventForm({
  event,
  onClose
}: {
  event: CommunityEvent | null
  onClose: () => void
}) {
  const isEdit = event !== null
  const locked = isEdit && event.status === 'Active'
  const { data: games } = useAdminCatalogue()
  const { data: groups } = useGameGroups()
  const create = useCreateEvent()
  const update = useUpdateEvent()

  const [title, setTitle] = useState(event?.title ?? '')
  const [description, setDescription] = useState(event?.description ?? '')
  const [bannerUrl, setBannerUrl] = useState(event?.bannerUrl ?? '')
  const [starts, setStarts] = useState(
    event
      ? toLocalInput(event.startsAt)
      : toLocalInput(new Date(Date.now() + 86_400_000).toISOString())
  )
  const [ends, setEnds] = useState(
    event
      ? toLocalInput(event.endsAt)
      : toLocalInput(new Date(Date.now() + 15 * 86_400_000).toISOString())
  )
  const [theme, setTheme] = useState<Theme>(
    event?.appId ? 'game' : event?.groupKey ? 'group' : 'all'
  )
  const [gameId, setGameId] = useState(event?.appId ? String(event.appId) : '')
  const [groupKey, setGroupKey] = useState(event?.groupKey ?? '')
  const [goal, setGoal] = useState(event?.goalCount ?? 25)
  const [badgeName, setBadgeName] = useState(event?.reward?.name ?? '')
  const [badgeDescription, setBadgeDescription] = useState(event?.reward?.description ?? '')
  const [badgeRarity, setBadgeRarity] = useState(event?.reward?.rarity ?? 'Rare')
  const [badgeGlyph, setBadgeGlyph] = useState(event?.reward?.glyph ?? 'medal')

  const pending = create.isPending || update.isPending
  const error = create.error ?? update.error

  const canSubmit =
    !pending &&
    title.trim() !== '' &&
    description.trim() !== '' &&
    starts !== '' &&
    ends !== '' &&
    goal >= 1 &&
    badgeName.trim() !== '' &&
    badgeDescription.trim() !== '' &&
    (theme !== 'game' || gameId !== '') &&
    (theme !== 'group' || groupKey !== '')

  const submit = () => {
    if (!canSubmit) return
    const payload: SaveEventPayload = {
      title: title.trim(),
      description: description.trim(),
      bannerUrl: bannerUrl.trim() === '' ? null : bannerUrl.trim(),
      startsAt: new Date(starts).toISOString(),
      endsAt: new Date(ends).toISOString(),
      goalCount: goal,
      targetExternalGameId: theme === 'game' ? gameId : null,
      targetGroupKey: theme === 'group' ? groupKey : null,
      badgeName: badgeName.trim(),
      badgeDescription: badgeDescription.trim(),
      badgeRarity,
      badgeGlyph
    }
    if (isEdit) update.mutate({ id: event.id, payload }, { onSuccess: onClose })
    else create.mutate(payload, { onSuccess: onClose })
  }

  return (
    <>
      <button
        onClick={onClose}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" strokeWidth={2.2} />
        Back to events
      </button>

      <h1 className="font-display text-3xl tracking-wide">{isEdit ? 'Edit event' : 'New event'}</h1>
      <TitleRule />
      <p className="mt-2 text-xs text-muted-foreground">
        Once the event starts, only the title, description and banner stay editable. Everything else
        locks.
      </p>

      <div className="mt-4 rounded-2xl border border-border bg-card p-5.5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Title" full>
            <input
              className={inputCls}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Autumn Achievement Rush"
            />
          </Field>
          <Field label="Description" full>
            <textarea
              className="min-h-19 w-full resize-y rounded-xl border border-input bg-secondary p-3 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this event about, in one or two sentences players will actually read."
            />
          </Field>
          <Field
            label="Banner image URL"
            optional
            full
            note="Leave empty for a brand gradient with the event title."
          >
            <input
              className={inputCls}
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://"
            />
          </Field>
          <Field label="Starts">
            <input
              type="datetime-local"
              className={inputCls}
              value={starts}
              onChange={(e) => setStarts(e.target.value)}
              disabled={locked}
            />
          </Field>
          <Field label="Ends">
            <input
              type="datetime-local"
              className={inputCls}
              value={ends}
              onChange={(e) => setEnds(e.target.value)}
              disabled={locked}
            />
          </Field>

          <Field label="Theme" full>
            <div className="grid grid-cols-3 gap-2.5">
              {THEMES.map((t) => {
                const Icon = t.icon
                const selected = theme === t.key
                return (
                  <button
                    key={t.key}
                    disabled={locked}
                    onClick={() => setTheme(t.key)}
                    className={`flex flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors disabled:opacity-50 ${
                      selected ? 'border-ring bg-brand-green/10' : 'border-border bg-secondary'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <Icon
                        className={`size-3.75 flex-none ${selected ? 'text-brand-green' : 'text-muted-foreground'}`}
                        strokeWidth={2}
                      />
                      {t.label}
                    </span>
                    <span className="text-xs leading-snug text-muted-foreground">{t.sub}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          {theme === 'game' && (
            <Field
              label="Game"
              full
              note="Games come from the shared catalogue. Add missing ones on the Curation tab first."
            >
              <select
                className={inputCls}
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                disabled={locked}
              >
                <option value="">Choose a game</option>
                {games?.map((g) => (
                  <option key={g.appId} value={String(g.appId)}>
                    {g.name}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {theme === 'group' && (
            <Field label="Franchise" full>
              <select
                className={inputCls}
                value={groupKey}
                onChange={(e) => setGroupKey(e.target.value)}
                disabled={locked}
              >
                <option value="">Choose a franchise</option>
                {groups?.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.displayName}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Goal" note="Achievements to unlock while the event runs.">
            <input
              type="number"
              min={1}
              className={inputCls}
              value={goal}
              onChange={(e) => setGoal(parseInt(e.target.value, 10) || 0)}
              disabled={locked}
            />
          </Field>
        </div>

        <SectionRule label="Reward badge" />

        <div className="rounded-xl border border-dashed border-border p-4">
          <div className="grid grid-cols-[84px_1fr_1fr] gap-4">
            <div className="flex flex-col items-center gap-2">
              <BadgeMedallion
                glyph={badgeGlyph}
                rarity={badgeRarity}
                earned
                pct={100}
                className="size-18"
              />
              <span
                className={`text-xs font-semibold uppercase tracking-[0.7px] ${RARITY_CLASS[badgeRarity] ?? ''}`}
              >
                {badgeRarity}
              </span>
              <span className="text-xs uppercase tracking-[0.8px] text-muted-foreground">
                Preview
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <Field label="Badge name">
                <input
                  className={inputCls}
                  value={badgeName}
                  onChange={(e) => setBadgeName(e.target.value)}
                  placeholder="Autumn Champion"
                  disabled={locked}
                />
              </Field>
              <Field label="Badge description">
                <input
                  className={inputCls}
                  value={badgeDescription}
                  onChange={(e) => setBadgeDescription(e.target.value)}
                  placeholder="Completed the Autumn Achievement Rush."
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="flex flex-col gap-3">
              <Field label="Rarity">
                <select
                  className={inputCls}
                  value={badgeRarity}
                  onChange={(e) => setBadgeRarity(e.target.value)}
                  disabled={locked}
                >
                  {RARITIES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="Icon"
                note="Exclusive to this event. Only participants who finish the goal in time can ever earn it."
              >
                <select
                  className={inputCls}
                  value={badgeGlyph}
                  onChange={(e) => setBadgeGlyph(e.target.value)}
                  disabled={locked}
                >
                  {GLYPH_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-border pt-4.5">
          {error && <p className="mr-auto text-xs text-destructive">{error.message}</p>}
          <Button variant="outline" size="brand" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="brand" disabled={!canSubmit} onClick={submit}>
            <Check className="size-4" />
            {isEdit ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </div>
    </>
  )
}

import { useState } from 'react'
import { Calendar, Check, Layers, Medal, Plus, Target, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TitleRule } from '@/components/brand/TitleRule'
import { BadgeMedallion } from '@/components/BadgeMedallion'
import { RARITY_CLASS } from '@/lib/rarity'
import { useEvents, useJoinEvent } from './useEvents'
import type { CommunityEvent } from './types'

const BANNER_GRADIENTS = [
  'linear-gradient(120deg,#edbb55,#6f5111)',
  'linear-gradient(120deg,#54A863,#1f4527)',
  'linear-gradient(120deg,#e08a3e,#6e3f12)',
  'linear-gradient(120deg,#5f9fd1,#274d6b)',
  'linear-gradient(120deg,#b5613e,#4a2317)'
]

function progressPct(event: CommunityEvent): number {
  if (event.completedAt) return 100
  if (!event.joined || !event.goalCount || event.goalCount <= 0) return 0
  return Math.min(100, Math.floor((event.progress / event.goalCount) * 100))
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function daysUntil(iso: string): number {
  return Math.max(1, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000))
}

function dateNote(event: CommunityEvent): { text: string; strong: boolean } {
  if (event.status === 'Upcoming') {
    const days = daysUntil(event.startsAt)
    return { text: `Starts in ${days} ${days === 1 ? 'day' : 'days'}`, strong: true }
  }
  if (event.status === 'Active') {
    const days = daysUntil(event.endsAt)
    return { text: `Ends in ${days} ${days === 1 ? 'day' : 'days'}`, strong: true }
  }
  return { text: `Ended ${formatDay(event.endsAt)}`, strong: false }
}

function taskText(event: CommunityEvent): string {
  const goal = event.goalCount ?? 0
  const scope = event.gameName
    ? `in ${event.gameName}`
    : event.groupName
      ? `across the ${event.groupName}`
      : 'in any of your games'
  return `Unlock ${goal} achievements ${scope} while the event runs.`
}

function participantText(event: CommunityEvent): string {
  if (event.status === 'Upcoming') return 'Not started'
  if (event.status === 'Ended') return `${event.participantCount} participated`
  return `${event.participantCount} participating`
}

function SectionRule({ label }: { label: string }) {
  return (
    <div className="mb-3.5 mt-7.5 flex items-center gap-3">
      <span className="font-display text-xs uppercase tracking-[1.6px] text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function StatusChip({ status }: { status: string }) {
  const cls =
    status === 'Active'
      ? 'bg-[rgba(84,168,99,0.92)] text-[#15331b]'
      : status === 'Upcoming'
        ? 'bg-[rgba(236,178,62,0.92)] text-[#3d2c07]'
        : 'bg-[rgba(26,25,23,0.82)] text-muted-foreground'

  return (
    <span
      className={`absolute left-3.5 top-3 inline-flex items-center rounded-full px-2.75 py-1 text-xs font-semibold uppercase tracking-[0.7px] ${cls}`}
    >
      {status}
    </span>
  )
}

function MiniCover({ appId, name }: { appId: number; name: string }) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className="relative grid h-8.25 w-5.5 flex-none place-items-center overflow-hidden rounded-md"
      style={{ background: 'linear-gradient(150deg,#edbb55,#6f5111)' }}
    >
      <span className="font-display text-xs text-[rgba(20,18,16,0.5)]">
        {name.charAt(0).toUpperCase()}
      </span>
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

function EventAction({
  event,
  onJoin,
  joining
}: {
  event: CommunityEvent
  onJoin: () => void
  joining: boolean
}) {
  if (event.completedAt) {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl border border-[rgba(84,168,99,0.34)] bg-[rgba(84,168,99,0.12)] px-3.75 py-2.25 text-sm font-medium text-brand-green">
        <Check className="size-3.75 flex-none" strokeWidth={2.6} />
        Completed · badge earned
      </span>
    )
  }
  if (event.status === 'Upcoming') {
    return <span className="text-sm text-muted-foreground">Participation opens when it starts</span>
  }
  if (event.status === 'Ended') {
    if (!event.joined) return null
    return (
      <span className="text-sm tabular-nums text-muted-foreground">
        You reached {event.progress} of {event.goalCount ?? 0}
      </span>
    )
  }
  if (!event.joined) {
    return (
      <Button variant="brand" size="brand" onClick={onJoin} disabled={joining}>
        <Plus className="size-4" strokeWidth={2.4} />
        Participate
      </Button>
    )
  }

  return (
    <div className="flex w-55 flex-col gap-1.75">
      <div className="h-2.25 w-full overflow-hidden rounded-full bg-secondary">
        <span
          className="block h-full rounded-full bg-brand-green"
          style={{ width: `${progressPct(event)}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs tabular-nums text-muted-foreground">
        <span>Your progress</span>
        <span>
          <b className="font-semibold text-foreground">
            {event.progress} / {event.goalCount ?? 0}
          </b>{' '}
          unlocked
        </span>
      </div>
    </div>
  )
}

function EventCard({
  event,
  onJoin,
  joining
}: {
  event: CommunityEvent
  onJoin: () => void
  joining: boolean
}) {
  const ended = event.status === 'Ended'
  const note = dateNote(event)

  return (
    <article className="mb-4 overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-accent hover:shadow-[0_9px_24px_rgba(0,0,0,0.32)]">
      <div
        className={`relative h-23 ${ended ? 'brightness-75 grayscale-60' : ''}`}
        style={{
          background: event.bannerUrl
            ? undefined
            : BANNER_GRADIENTS[event.id % BANNER_GRADIENTS.length]
        }}
      >
        {event.bannerUrl && (
          <img
            src={event.bannerUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <span className="absolute inset-0 grid place-items-center px-4 text-center font-display text-3xl tracking-[2px] text-[rgba(20,18,16,0.38)]">
          {event.title.toUpperCase()}
        </span>
        <StatusChip status={event.status} />
      </div>

      <div className="px-5 pb-4.5 pt-4">
        <div className="text-xs tabular-nums text-muted-foreground">
          {formatDay(event.startsAt)} – {formatDay(event.endsAt)} ·{' '}
          {note.strong ? <b className="font-semibold text-foreground">{note.text}</b> : note.text}
        </div>
        <h2
          className={`mt-1.5 font-display text-lg leading-tight tracking-[0.3px] ${ended ? 'opacity-80' : ''}`}
        >
          {event.title}
        </h2>
        <p
          className={`mt-2 text-sm leading-relaxed text-muted-foreground ${ended ? 'opacity-80' : ''}`}
        >
          {event.description}
        </p>
        <div className={`mt-3 flex items-center gap-2.25 text-sm ${ended ? 'opacity-80' : ''}`}>
          <Target className="size-4 flex-none text-brand-yellow" />
          {taskText(event)}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4.5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {event.appId !== null ? (
              <>
                <MiniCover appId={event.appId} name={event.gameName ?? ''} />
                {event.gameName}
              </>
            ) : event.groupName ? (
              <>
                <Medal className="size-4 flex-none" />
                {event.groupName}
              </>
            ) : (
              <>
                <Layers className="size-4 flex-none" />
                All games
              </>
            )}
          </div>
          <div className="flex items-center gap-1.75 text-sm tabular-nums text-muted-foreground">
            <Users className="size-3.75 flex-none" />
            {participantText(event)}
          </div>
          {event.joinedAt && (
            <div className="text-xs text-muted-foreground">Joined {formatDay(event.joinedAt)}</div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div className="flex min-w-0 items-center gap-3.25">
            {event.reward && (
              <>
                <BadgeMedallion
                  glyph={event.reward.glyph}
                  rarity={event.reward.rarity}
                  earned={event.completedAt !== null}
                  pct={progressPct(event)}
                  className="size-13"
                />
                <div>
                  <div className="font-display text-sm tracking-[0.2px]">{event.reward.name}</div>
                  <div
                    className={`mt-0.75 text-xs font-semibold uppercase tracking-[0.7px] ${
                      RARITY_CLASS[event.reward.rarity] ?? RARITY_CLASS.Common
                    }`}
                  >
                    Event badge · {event.reward.rarity}
                  </div>
                </div>
              </>
            )}
          </div>
          <EventAction event={event} onJoin={onJoin} joining={joining} />
        </div>
      </div>
    </article>
  )
}

function EmptyState() {
  return (
    <div className="grid place-items-center px-6 py-15">
      <div className="max-w-110 text-center">
        <div
          className="mx-auto mb-5.5 grid size-26 place-items-center rounded-full border-2 border-dashed border-border text-muted-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]"
          style={{ background: 'radial-gradient(circle at 36% 30%, #423d35, #2a2722)' }}
        >
          <Calendar strokeWidth={1.6} className="size-10" />
        </div>
        <h2 className="font-display text-2xl tracking-[0.3px]">Nothing scheduled right now</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Events show up here when they're announced. Each one runs for a limited time, has a task
          to complete, and pays out a badge you can only earn by taking part.
        </p>
      </div>
    </div>
  )
}

function EventsSkeleton() {
  return (
    <div className="mt-7.5 flex flex-col gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-70 animate-pulse rounded-2xl border border-border bg-card" />
      ))}
    </div>
  )
}

export function EventsPage() {
  const { data: events, isLoading } = useEvents()
  const join = useJoinEvent()

  const all = events ?? []
  const active = all
    .filter((e) => e.status === 'Active')
    .slice()
    .sort((a, b) => a.endsAt.localeCompare(b.endsAt))
  const upcoming = all
    .filter((e) => e.status === 'Upcoming')
    .slice()
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  const past = all
    .filter((e) => e.status === 'Ended')
    .slice()
    .sort((a, b) => b.endsAt.localeCompare(a.endsAt))

  const renderSection = (label: string, section: CommunityEvent[]) =>
    section.length > 0 && (
      <>
        <SectionRule label={label} />
        {section.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onJoin={() => join.mutate(event.id)}
            joining={join.isPending && join.variables === event.id}
          />
        ))}
      </>
    )

  return (
    <div className="mx-auto max-w-215 px-8 pt-6.5 pb-12">
      <h1 className="font-display text-3xl tracking-[0.4px]">Events</h1>
      <TitleRule className="mt-2.5 w-13.5" />

      {isLoading ? (
        <EventsSkeleton />
      ) : all.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="mt-2 text-sm tabular-nums text-foreground">
            <b className="font-display font-normal text-brand-yellow">{active.length}</b>{' '}
            {active.length === 1 ? 'event' : 'events'} happening now
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Join an event, complete its task before it ends, and earn a badge you can't get any
            other way. Progress counts from when you join and updates when you sync.
          </div>

          {renderSection('Happening now', active)}
          {renderSection('Upcoming', upcoming)}
          {renderSection('Past events', past)}
        </>
      )}
    </div>
  )
}

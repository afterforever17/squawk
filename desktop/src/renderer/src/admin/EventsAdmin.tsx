import { CircleX, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEvents } from '@/events/useEvents'
import type { CommunityEvent } from '@/events/types'
import { useCloseEvent, useDeleteEvent } from './useAdmin'

const STATUS_RANK: Record<string, number> = { Active: 0, Upcoming: 1, Ended: 2 }

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function summaryLine(event: CommunityEvent): string {
  const theme = event.gameName ?? event.groupName ?? 'All games'
  const participants =
    event.status === 'Upcoming'
      ? 'Not started'
      : event.status === 'Ended'
        ? `${event.participantCount} participated`
        : `${event.participantCount} participating`
  const parts = [
    `${formatDay(event.startsAt)} – ${formatDay(event.endsAt)}`,
    `${event.goalCount ?? 0} achievements`,
    theme,
    participants
  ]
  if (event.reward) parts.push(`${event.reward.name} (${event.reward.rarity})`)
  return parts.join(' · ')
}

function StatusChip({ status }: { status: string }) {
  const cls =
    status === 'Active'
      ? 'bg-[rgba(84,168,99,0.92)] text-[#15331b]'
      : status === 'Upcoming'
        ? 'bg-[rgba(236,178,62,0.92)] text-[#3d2c07]'
        : 'bg-secondary text-muted-foreground'

  return (
    <span
      className={`inline-flex flex-none items-center rounded-full px-2.75 py-1 text-xs font-semibold uppercase tracking-[0.7px] ${cls}`}
    >
      {status}
    </span>
  )
}

export function EventsAdmin({
  onNew,
  onEdit
}: {
  onNew: () => void
  onEdit: (event: CommunityEvent) => void
}) {
  const { data: events, isPending, isError } = useEvents()
  const close = useCloseEvent()
  const del = useDeleteEvent()

  const rows = events
    ? [...events].sort(
        (a, b) =>
          STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
          new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
      )
    : []

  return (
    <>
      <div className="mt-5.5 flex flex-wrap items-center justify-between gap-4">
        <span className="font-display text-base tracking-wide">All events</span>
        <Button variant="brand" size="brand" onClick={onNew}>
          <Plus className="size-4" />
          New event
        </Button>
      </div>

      {isPending ? (
        <p className="mt-4 text-sm text-muted-foreground">Loading events</p>
      ) : isError || !events ? (
        <p className="mt-4 text-sm text-destructive">
          Couldn't load events. Try again in a moment.
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No events yet. Create the first one.</p>
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
          {rows.map((event) => {
            const busy =
              (close.isPending && close.variables === event.id) ||
              (del.isPending && del.variables === event.id)

            return (
              <div
                key={event.id}
                className="flex flex-wrap items-center gap-4 border-t border-border p-4 first:border-t-0"
              >
                <StatusChip status={event.status} />
                <div className="min-w-55 flex-1">
                  <div
                    className={`font-display text-sm tracking-wide ${event.status === 'Ended' ? 'opacity-75' : ''}`}
                  >
                    {event.title}
                  </div>
                  <div className="mt-1 text-xs tabular-nums text-muted-foreground">
                    {summaryLine(event)}
                  </div>
                </div>
                {event.status !== 'Ended' && (
                  <div className="flex flex-none items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => onEdit(event)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    {event.status === 'Active' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => close.mutate(event.id)}
                      >
                        <CircleX className="size-3.5" />
                        Close early
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => del.mutate(event.id)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

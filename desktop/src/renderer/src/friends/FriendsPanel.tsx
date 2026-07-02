import { useEffect, useState, type ComponentType } from 'react'
import {
  Award,
  Check,
  CircleCheck,
  CirclePlus,
  Inbox,
  Minus,
  RefreshCw,
  Search,
  Trophy,
  UserPlus,
  Users,
  X
} from 'lucide-react'
import { BrandBand } from '@/components/brand/BrandBand'
import { Button } from '@/components/ui/button'
import { PlayerProfileDialog } from '@/profile/PlayerProfileDialog'
import { avatarImage } from '@/lib/avatarImage'
import { useSearch } from '@/search/useSearch'
import { relationshipWith } from './FriendActions'
import { useActivity, useFriendActions, useFriends } from './useFriends'

const ACTIVITY_TONE: Record<string, { icon: ComponentType<{ className?: string }>; tone: string }> =
  {
    AchievementUnlocked: { icon: Trophy, tone: 'bg-brand-green/15 text-brand-green' },
    BadgeEarned: { icon: Award, tone: 'bg-brand-yellow/15 text-brand-yellow' },
    GameFullyCompleted: { icon: CircleCheck, tone: 'bg-brand-green/15 text-brand-green' },
    GameImported: { icon: CirclePlus, tone: 'bg-secondary text-muted-foreground' }
  }

function useDebounced(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function RowAvatar({
  displayName,
  avatarUrl,
  dot = false
}: {
  displayName: string
  avatarUrl: string | null
  dot?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const src = avatarUrl ? avatarImage(avatarUrl) : null
  const showImage = !!src && !failed

  return (
    <div className="relative grid size-9.5 flex-none place-items-center rounded-full bg-accent font-display text-sm">
      {showImage ? (
        <img
          src={src!}
          alt=""
          onError={() => setFailed(true)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        displayName.charAt(0).toUpperCase()
      )}
      {dot && (
        <span className="absolute -bottom-px -right-px size-2.75 rounded-full border-2 border-card bg-muted-foreground" />
      )}
    </div>
  )
}

function RowMeta({ name, sub }: { name: string; sub: string | null }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-medium">{name}</span>
      {sub && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{sub}</span>}
    </span>
  )
}

function SecLabel({ children }: { children: string }) {
  return (
    <div className="px-2.5 pb-1 pt-2.5 font-display text-xs uppercase tracking-[1px] text-muted-foreground">
      {children}
    </div>
  )
}

function EmptyState({
  icon: Icon,
  title,
  sub,
  fill = true
}: {
  icon: ComponentType<{ className?: string }>
  title?: string
  sub: string
  fill?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2.5 p-6 text-center ${fill ? 'h-full' : 'py-8'}`}
    >
      <Icon className="size-8 text-muted-foreground opacity-70" />
      {title && <div className="text-sm">{title}</div>}
      <p className="max-w-60 text-xs leading-relaxed text-muted-foreground">{sub}</p>
    </div>
  )
}

function PanelNote({ children, destructive = false }: { children: string; destructive?: boolean }) {
  return (
    <div
      className={`grid h-full place-items-center p-6 text-sm ${destructive ? 'text-destructive' : 'text-muted-foreground'}`}
    >
      {children}
    </div>
  )
}

function TopTab({
  label,
  active,
  onClick
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`relative pb-2.5 font-display text-xs uppercase tracking-[1px] transition-colors ${
        active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      {label}
      {active && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-sm bg-primary" />}
    </button>
  )
}

function SubTab({
  label,
  badge,
  active,
  onClick
}: {
  label: string
  badge?: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs transition-colors ${
        active
          ? 'bg-accent font-semibold text-foreground'
          : 'font-medium text-muted-foreground hover:bg-secondary hover:text-foreground'
      }`}
    >
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
          {badge}
        </span>
      )}
    </button>
  )
}

function AllTab({ onOpen }: { onOpen: (userId: number) => void }) {
  const { data, isPending, isError, error } = useFriends()

  if (isPending) return <PanelNote>Loading friends…</PanelNote>
  if (isError) return <PanelNote destructive>{error.message}</PanelNote>
  if (data.friends.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No friends yet"
        sub="Use Add to find players by name and send a request."
      />
    )
  }

  return (
    <div className="p-1.5">
      {data.friends.map((friend) => (
        <button
          key={friend.friendshipId}
          onClick={() => onOpen(friend.userId)}
          className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-secondary"
        >
          <RowAvatar displayName={friend.displayName} avatarUrl={friend.avatarUrl} dot />
          <RowMeta name={friend.displayName} sub={friend.playstyle ?? 'No playstyle yet'} />
        </button>
      ))}
    </div>
  )
}

function PendingTab() {
  const { data, isPending, isError, error } = useFriends()
  const { accept, remove } = useFriendActions()

  if (isPending) return <PanelNote>Loading requests…</PanelNote>
  if (isError) return <PanelNote destructive>{error.message}</PanelNote>
  if (data.incoming.length === 0 && data.sent.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No pending requests"
        sub="Requests you receive or send will show up here."
      />
    )
  }

  const busy = accept.isPending || remove.isPending

  return (
    <div className="pb-1.5">
      {data.incoming.length > 0 && (
        <>
          <SecLabel>Incoming</SecLabel>
          <div className="px-1.5">
            {data.incoming.map((row) => (
              <div key={row.friendshipId} className="flex items-center gap-3 rounded-lg p-2">
                <RowAvatar displayName={row.displayName} avatarUrl={row.avatarUrl} />
                <RowMeta name={row.displayName} sub={row.playstyle ?? 'No playstyle yet'} />
                <div className="flex flex-none items-center gap-1.5">
                  <Button
                    variant="brand"
                    size="icon"
                    className="size-8"
                    aria-label="Accept"
                    disabled={busy}
                    onClick={() => accept.mutate(row.friendshipId)}
                  >
                    <Check className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-foreground"
                    aria-label="Ignore"
                    disabled={busy}
                    onClick={() => remove.mutate(row.friendshipId)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {data.sent.length > 0 && (
        <>
          <SecLabel>Sent</SecLabel>
          <div className="px-1.5">
            {data.sent.map((row) => (
              <div key={row.friendshipId} className="flex items-center gap-3 rounded-lg p-2">
                <RowAvatar displayName={row.displayName} avatarUrl={row.avatarUrl} />
                <RowMeta name={row.displayName} sub={null} />
                <div className="flex flex-none items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Requested</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-foreground"
                    aria-label="Cancel request"
                    disabled={busy}
                    onClick={() => remove.mutate(row.friendshipId)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function AddTab() {
  const [q, setQ] = useState('')
  const term = useDebounced(q.trim(), 200)
  const { data: results, isFetching } = useSearch(term)
  const { data: graph } = useFriends()
  const { send } = useFriendActions()

  const players = term.length >= 2 ? (results?.players ?? []) : []

  return (
    <div>
      <div className="m-2.5 flex h-10 items-center gap-2.5 rounded-xl border border-border bg-secondary px-3 focus-within:border-ring">
        <Search className="size-4 flex-none text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search players by name"
          className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {term.length < 2 ? (
        <EmptyState
          icon={Users}
          sub="Search players by name to send a friend request."
          fill={false}
        />
      ) : players.length === 0 && !isFetching ? (
        <EmptyState icon={Users} sub={`No players match "${term}".`} fill={false} />
      ) : (
        <>
          <SecLabel>Results</SecLabel>
          <div className="px-1.5 pb-1.5">
            {players.map((player) => {
              const rel = relationshipWith(graph, player.userId)
              return (
                <div key={player.userId} className="flex items-center gap-3 rounded-lg p-2">
                  <RowAvatar displayName={player.displayName} avatarUrl={null} />
                  <RowMeta
                    name={player.displayName}
                    sub={player.playstyle ? `${player.playstyle} playstyle` : 'No playstyle yet'}
                  />
                  <div className="flex-none">
                    {rel.kind === 'friends' && (
                      <span className="text-xs text-muted-foreground">Friends</span>
                    )}
                    {rel.kind === 'sent' && (
                      <span className="text-xs text-muted-foreground">Requested</span>
                    )}
                    {rel.kind === 'incoming' && (
                      <span className="text-xs text-muted-foreground">Pending</span>
                    )}
                    {rel.kind === 'none' && (
                      <Button
                        variant="brand"
                        size="sm"
                        disabled={send.isPending}
                        onClick={() => send.mutate(player.userId)}
                      >
                        <UserPlus className="size-3.5" />
                        Add
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function ActivityTab() {
  const { data: graph } = useFriends()
  const { data, isPending, isError, error } = useActivity()

  if (isPending) return <PanelNote>Loading activity…</PanelNote>
  if (isError) return <PanelNote destructive>{error.message}</PanelNote>
  if ((graph?.friends.length ?? 0) === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Quiet for now"
        sub="Add friends to see what they have been playing."
      />
    )
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon={RefreshCw}
        title="Nothing new yet"
        sub="Your friends' unlocks, badges, and imports will show up here after their next sync."
      />
    )
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 px-3.5 pb-1 pt-3 text-xs text-muted-foreground">
        <RefreshCw className="size-3 flex-none" />
        Updated when your friends sync
      </div>
      <div className="p-1.5 pt-0.5">
        {data.map((entry) => {
          const { icon: Icon, tone } = ACTIVITY_TONE[entry.type] ?? ACTIVITY_TONE.GameImported
          return (
            <div key={entry.id} className="flex items-start gap-3 px-2 py-2">
              <span className={`grid size-8.5 flex-none place-items-center rounded-lg ${tone}`}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-normal">
                  <span className="font-semibold">{entry.userName}</span> {entry.title}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {timeAgo(entry.createdAt)}
                </span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function FriendsPanel({ onCollapse }: { onCollapse: () => void }) {
  const [tab, setTab] = useState<'friends' | 'activity'>('friends')
  const [sub, setSub] = useState<'all' | 'pending' | 'add'>('all')
  const [playerId, setPlayerId] = useState<number | null>(null)
  const [playerOpen, setPlayerOpen] = useState(false)

  const { data } = useFriends()
  const pendingCount = (data?.incoming.length ?? 0) + (data?.sent.length ?? 0)

  function openPlayer(userId: number) {
    setPlayerId(userId)
    setPlayerOpen(true)
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex h-130 w-86 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
      <BrandBand />

      <div className="flex flex-none items-end justify-between border-b border-border pl-3.5 pr-2.5 pt-3">
        <div className="flex gap-4.5">
          <TopTab label="Friends" active={tab === 'friends'} onClick={() => setTab('friends')} />
          <TopTab label="Activity" active={tab === 'activity'} onClick={() => setTab('activity')} />
        </div>
        <button
          aria-label="Collapse"
          onClick={onCollapse}
          className="mb-1.5 grid size-7.5 flex-none place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Minus className="size-4" />
        </button>
      </div>

      {tab === 'friends' && (
        <div className="flex flex-none gap-1 border-b border-border p-2">
          <SubTab label="All" active={sub === 'all'} onClick={() => setSub('all')} />
          <SubTab
            label="Pending"
            badge={pendingCount}
            active={sub === 'pending'}
            onClick={() => setSub('pending')}
          />
          <SubTab label="Add" active={sub === 'add'} onClick={() => setSub('add')} />
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto">
        {tab === 'activity' ? (
          <ActivityTab />
        ) : sub === 'all' ? (
          <AllTab onOpen={openPlayer} />
        ) : sub === 'pending' ? (
          <PendingTab />
        ) : (
          <AddTab />
        )}
      </div>

      <PlayerProfileDialog userId={playerId} open={playerOpen} onOpenChange={setPlayerOpen} />
    </div>
  )
}

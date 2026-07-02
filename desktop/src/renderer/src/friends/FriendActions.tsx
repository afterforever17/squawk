import { Check, Clock, MessageCircle, UserMinus, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFriendActions, useFriends } from './useFriends'
import type { FriendsData } from './types'

export type Relationship =
  | { kind: 'none' }
  | { kind: 'sent'; friendshipId: number }
  | { kind: 'incoming'; friendshipId: number }
  | { kind: 'friends'; friendshipId: number }

export function relationshipWith(data: FriendsData | undefined, userId: number): Relationship {
  const friend = data?.friends.find((f) => f.userId === userId)
  if (friend) return { kind: 'friends', friendshipId: friend.friendshipId }
  const incoming = data?.incoming.find((f) => f.userId === userId)
  if (incoming) return { kind: 'incoming', friendshipId: incoming.friendshipId }
  const sent = data?.sent.find((f) => f.userId === userId)
  if (sent) return { kind: 'sent', friendshipId: sent.friendshipId }
  return { kind: 'none' }
}

export function FriendActions({ userId }: { userId: number }) {
  const { data, isPending } = useFriends()
  const { send, accept, remove } = useFriendActions()
  const rel = relationshipWith(data, userId)
  const busy = isPending || send.isPending || accept.isPending || remove.isPending

  const message = (
    <Button variant="secondary" size="brand" className="flex-1" disabled>
      <MessageCircle className="size-4" />
      Message
    </Button>
  )

  if (rel.kind === 'incoming') {
    return (
      <div className="mt-4.5 flex gap-2.5">
        <Button
          variant="brand"
          size="brand"
          className="flex-1"
          disabled={busy}
          onClick={() => accept.mutate(rel.friendshipId)}
        >
          <Check className="size-4" />
          Accept
        </Button>
        <Button
          variant="secondary"
          size="brand"
          className="flex-1"
          disabled={busy}
          onClick={() => remove.mutate(rel.friendshipId)}
        >
          Ignore
        </Button>
      </div>
    )
  }

  if (rel.kind === 'sent') {
    return (
      <div className="mt-4.5 flex gap-2.5">
        <Button variant="secondary" size="brand" className="flex-1 text-muted-foreground" disabled>
          <Clock className="size-4" />
          Requested
        </Button>
        {message}
      </div>
    )
  }

  if (rel.kind === 'friends') {
    return (
      <div className="mt-4.5 flex gap-2.5">
        <Button
          variant="outline"
          size="brand"
          className="flex-1 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
          disabled={busy}
          onClick={() => remove.mutate(rel.friendshipId)}
        >
          <UserMinus className="size-4" />
          Remove friend
        </Button>
        {message}
      </div>
    )
  }

  return (
    <div className="mt-4.5 flex gap-2.5">
      <Button
        variant="brand"
        size="brand"
        className="flex-1"
        disabled={busy}
        onClick={() => send.mutate(userId)}
      >
        <UserPlus className="size-4" />
        Add friend
      </Button>
      {message}
    </div>
  )
}

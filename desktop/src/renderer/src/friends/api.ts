import { authedFetch, readError } from '../lib/http'
import type { ActivityEntry, FriendsData } from './types'

export async function getFriends(): Promise<FriendsData> {
  const res = await authedFetch('/api/friends')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function sendFriendRequest(userId: number): Promise<void> {
  const res = await authedFetch('/api/friends', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId })
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function acceptFriendRequest(friendshipId: number): Promise<void> {
  const res = await authedFetch(`/api/friends/${friendshipId}/accept`, { method: 'POST' })
  if (!res.ok) throw new Error(await readError(res))
}

export async function removeFriendship(friendshipId: number): Promise<void> {
  const res = await authedFetch(`/api/friends/${friendshipId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await readError(res))
}

export async function getActivity(): Promise<ActivityEntry[]> {
  const res = await authedFetch('/api/friends/activity')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

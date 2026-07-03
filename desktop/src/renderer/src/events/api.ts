import { authedFetch, readError } from '../lib/http'
import type { CommunityEvent } from './types'

export async function getEvents(): Promise<CommunityEvent[]> {
  const res = await authedFetch('/api/events')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function joinEvent(eventId: number): Promise<void> {
  const res = await authedFetch(`/api/events/${eventId}/join`, { method: 'POST' })
  if (!res.ok) throw new Error(await readError(res))
}

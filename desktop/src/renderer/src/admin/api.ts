import { authedFetch, readError } from '../lib/http'
import type { AdminGame, AdminGameDetail, GameGroup, SaveEventPayload } from './types'

const JSON_HEADERS = { 'Content-Type': 'application/json' }

export async function getCatalogue(): Promise<AdminGame[]> {
  const res = await authedFetch('/api/admin/catalogue')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function addGame(appId: number): Promise<AdminGame> {
  const res = await authedFetch('/api/admin/catalogue', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ appId })
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function getGame(appId: number): Promise<AdminGameDetail> {
  const res = await authedFetch(`/api/admin/catalogue/${appId}`)
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function toggleTag(input: {
  achievementId: number
  label: string
  enabled: boolean
}): Promise<void> {
  const res = await authedFetch(`/api/admin/achievements/${input.achievementId}/tags`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify({ label: input.label, enabled: input.enabled })
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function setDescription(input: {
  achievementId: number
  description: string
}): Promise<void> {
  const res = await authedFetch(`/api/admin/achievements/${input.achievementId}/description`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify({ description: input.description })
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function setCurated(input: { appId: number; isCurated: boolean }): Promise<void> {
  const res = await authedFetch(`/api/admin/catalogue/${input.appId}/curated`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify({ isCurated: input.isCurated })
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function getGroups(): Promise<GameGroup[]> {
  const res = await authedFetch('/api/admin/groups')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function createEvent(payload: SaveEventPayload): Promise<void> {
  const res = await authedFetch('/api/admin/events', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function updateEvent(input: { id: number; payload: SaveEventPayload }): Promise<void> {
  const res = await authedFetch(`/api/admin/events/${input.id}`, {
    method: 'PUT',
    headers: JSON_HEADERS,
    body: JSON.stringify(input.payload)
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function closeEvent(id: number): Promise<void> {
  const res = await authedFetch(`/api/admin/events/${id}/close`, { method: 'POST' })
  if (!res.ok) throw new Error(await readError(res))
}

export async function deleteEvent(id: number): Promise<void> {
  const res = await authedFetch(`/api/admin/events/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await readError(res))
}

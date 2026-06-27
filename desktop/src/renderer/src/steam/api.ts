import type { SteamConnection, SteamLoginUrl } from './types'
import { authedFetch, readError } from '@renderer/lib/http'

export async function getLoginUrl(): Promise<SteamLoginUrl> {
  const res = await authedFetch('/api/steam/login-url')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function completeLink(returnUrl: string): Promise<SteamConnection> {
  const res = await authedFetch('/api/steam/complete-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ returnUrl })
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function getConnection(): Promise<SteamConnection> {
  const res = await authedFetch('/api/steam/connection')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}


export async function disconnect(): Promise<void> {
  const res = await authedFetch('/api/steam/connection', { method: 'DELETE' })
  if (!res.ok) throw new Error(await readError(res))
}
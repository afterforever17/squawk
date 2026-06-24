import { API_BASE } from '../lib/config'
import { getToken } from '../auth/token'
import type { SteamConnection, SteamLoginUrl } from './types'

interface ErrorBody {
  message?: string
}

function authedFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${getToken()}`
    }
  })
}

async function readError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as ErrorBody | null
  return data?.message ?? 'Something went wrong. Please try again.'
}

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
import { authedFetch, readError } from '../lib/http'
import type { Profile, UpdateProfileRequest } from './types'

export async function getMyProfile(): Promise<Profile> {
  const res = await authedFetch('/api/profile')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function getProfileById(userId: number): Promise<Profile> {
  const res = await authedFetch(`/api/profile/${userId}`)
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function updateProfile(req: UpdateProfileRequest): Promise<Profile> {
  const res = await authedFetch('/api/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req)
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

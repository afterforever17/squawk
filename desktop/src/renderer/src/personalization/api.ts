import { authedFetch, readError } from '../lib/http'
import type { Personalization } from './types'

export async function getPersonalization(): Promise<Personalization> {
  const res = await authedFetch('/api/personalization')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function updatePersonalization(
  filterPresetName: string | null,
  ignoredTags: string[]
): Promise<Personalization> {
  const res = await authedFetch('/api/personalization', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filterPresetName, ignoredTags })
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

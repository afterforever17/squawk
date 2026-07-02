import { authedFetch, readError } from '../lib/http'
import type { Badge } from './types'

export async function getBadges(): Promise<Badge[]> {
  const res = await authedFetch('/api/badges')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

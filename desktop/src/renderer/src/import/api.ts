import { authedFetch, readError } from '../lib/http'
import type { OwnedGame } from './types'

export async function getOwnedGames(): Promise<OwnedGame[]> {
  const res = await authedFetch('/api/steam/owned-games')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

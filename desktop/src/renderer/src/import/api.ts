import { authedFetch, readError } from '../lib/http'
import type { ImportSummary, OwnedGame } from './types'

export async function getOwnedGames(): Promise<OwnedGame[]> {
  const res = await authedFetch('/api/steam/owned-games')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function importGames(appIds: number[]): Promise<ImportSummary> {
  const res = await authedFetch('/api/steam/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appIds })
  })
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

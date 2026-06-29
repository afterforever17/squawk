import { authedFetch, readError } from '../lib/http'
import type { Achievement, GameAchievements } from './types'

export async function getGameAchievements(appId: number): Promise<GameAchievements> {
  const res = await authedFetch(`/api/library/${appId}`)
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

export async function getAllAchievements(): Promise<Achievement[]> {
  const res = await authedFetch('/api/achievements')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

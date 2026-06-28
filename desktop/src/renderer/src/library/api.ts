import { authedFetch, readError } from '../lib/http'
import type { LibraryGame } from './types'

export async function getLibrary(): Promise<LibraryGame[]> {
  const res = await authedFetch('/api/library')
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

import { authedFetch, readError } from '../lib/http'
import type { SearchResults } from './types'

export async function search(term: string): Promise<SearchResults> {
  const res = await authedFetch(`/api/search?q=${encodeURIComponent(term)}`)
  if (!res.ok) throw new Error(await readError(res))
  return res.json()
}

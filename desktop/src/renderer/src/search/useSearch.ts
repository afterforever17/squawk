import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { search } from './api'
import type { SearchResults } from './types'

export function useSearch(term: string) {
  return useQuery<SearchResults>({
    queryKey: ['search', term],
    queryFn: () => search(term),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false
  })
}

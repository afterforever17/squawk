import { useQuery } from '@tanstack/react-query'
import { getLibrary } from './api'
import type { LibraryGame } from './types'

export const LIBRARY_KEY = ['library']

export function useLibrary() {
  return useQuery<LibraryGame[]>({
    queryKey: LIBRARY_KEY,
    queryFn: getLibrary,
    refetchOnWindowFocus: false
  })
}

import { useQuery } from '@tanstack/react-query'
import { getPersonalization } from './api'
import type { Personalization } from './types'

export const PERSONALIZATION_KEY = ['personalization']

export function usePersonalization() {
  return useQuery<Personalization>({
    queryKey: PERSONALIZATION_KEY,
    queryFn: getPersonalization,
    refetchOnWindowFocus: false
  })
}

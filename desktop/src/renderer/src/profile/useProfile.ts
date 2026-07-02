import { useQuery } from '@tanstack/react-query'
import { getMyProfile } from './api'
import type { Profile } from './types'

export const PROFILE_KEY = ['profile']

export function useProfile() {
  return useQuery<Profile>({
    queryKey: PROFILE_KEY,
    queryFn: getMyProfile,
    refetchOnWindowFocus: false
  })
}

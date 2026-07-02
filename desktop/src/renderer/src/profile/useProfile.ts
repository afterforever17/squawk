import { useQuery } from '@tanstack/react-query'
import { getMyProfile, getProfileById } from './api'
import type { Profile } from './types'

export const PROFILE_KEY = ['profile']

export function useProfile() {
  return useQuery<Profile>({
    queryKey: PROFILE_KEY,
    queryFn: getMyProfile,
    refetchOnWindowFocus: false
  })
}

export function useProfileById(userId: number) {
  return useQuery<Profile>({
    queryKey: ['profile', userId],
    queryFn: () => getProfileById(userId),
    refetchOnWindowFocus: false
  })
}

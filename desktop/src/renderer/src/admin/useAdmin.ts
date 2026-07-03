import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LIBRARY_KEY } from '@/library/useLibrary'
import { ACHIEVEMENTS_KEY } from '@/achievements/useAllAchievements'
import { GAME_ACHIEVEMENTS_KEY } from '@/achievements/useGameAchievements'
import { EVENTS_KEY } from '@/events/useEvents'
import {
  addGame,
  closeEvent,
  createEvent,
  deleteEvent,
  getCatalogue,
  getGame,
  getGroups,
  setCurated,
  setDescription,
  toggleTag,
  updateEvent
} from './api'
import type { AdminGame, AdminGameDetail, GameGroup } from './types'

export const ADMIN_CATALOGUE_KEY = ['adminCatalogue']
export const ADMIN_GAME_KEY = ['adminGame']

export function useAdminCatalogue() {
  return useQuery<AdminGame[]>({
    queryKey: ADMIN_CATALOGUE_KEY,
    queryFn: getCatalogue,
    refetchOnWindowFocus: false
  })
}

export function useAdminGame(appId: number) {
  return useQuery<AdminGameDetail>({
    queryKey: [...ADMIN_GAME_KEY, appId],
    queryFn: () => getGame(appId),
    refetchOnWindowFocus: false
  })
}

export function useGameGroups() {
  return useQuery<GameGroup[]>({
    queryKey: ['gameGroups'],
    queryFn: getGroups,
    refetchOnWindowFocus: false,
    staleTime: Infinity
  })
}

export function useAddGame() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addGame,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_CATALOGUE_KEY })
  })
}

export function useToggleTag(appId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_GAME_KEY, appId] })
      queryClient.invalidateQueries({ queryKey: ADMIN_CATALOGUE_KEY })
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: GAME_ACHIEVEMENTS_KEY })
    }
  })
}

export function useSetDescription(appId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setDescription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_GAME_KEY, appId] })
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENTS_KEY })
      queryClient.invalidateQueries({ queryKey: GAME_ACHIEVEMENTS_KEY })
    }
  })
}

export function useSetCurated(appId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setCurated,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_GAME_KEY, appId] })
      queryClient.invalidateQueries({ queryKey: ADMIN_CATALOGUE_KEY })
      queryClient.invalidateQueries({ queryKey: LIBRARY_KEY })
    }
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
  })
}

export function useUpdateEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
  })
}

export function useCloseEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: closeEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY })
  })
}

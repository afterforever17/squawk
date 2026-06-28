import { useMutation } from '@tanstack/react-query'
import { importGames } from './api'
import type { ImportSummary } from './types'

export function useImportGames() {
  return useMutation<ImportSummary, Error, number[]>({
    mutationFn: importGames
  })
}

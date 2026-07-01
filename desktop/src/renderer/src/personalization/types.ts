export interface Personalization {
  questionnaireCompleted: boolean
  filterPresetName: string | null
  ignoredTags: string[]
}

export type FilterMode = 'filtered' | 'raw'

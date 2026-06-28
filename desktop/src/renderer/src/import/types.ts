export interface OwnedGame {
  appId: number
  name: string
  playtimeMinutes: number
  hasStats: boolean
}

export interface ImportSummary {
  gamesImported: number
  achievementsTotal: number
  achievementsUnlocked: number
  gamesSkipped: number
}

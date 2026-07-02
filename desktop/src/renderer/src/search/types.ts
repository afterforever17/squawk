export interface SearchGame {
  appId: number
  name: string
  achievementsTotal: number
  achievementsUnlocked: number
}

export interface SearchAchievement {
  displayName: string
  gameName: string
  appId: number
  isUnlocked: boolean
}

export interface SearchPlayer {
  userId: number
  displayName: string
  playstyle: string | null
}

export interface SearchBadge {
  id: number
  name: string
  rarity: string
  glyph: string | null
  earned: boolean
}

export interface SearchResults {
  games: SearchGame[]
  achievements: SearchAchievement[]
  players: SearchPlayer[]
  badges: SearchBadge[]
}

export interface Achievement {
  apiName: string
  displayName: string
  description: string | null
  iconUrl: string | null
  iconGrayUrl: string | null
  isHidden: boolean
  globalUnlockPercent: number | null
  isUnlocked: boolean
  unlockedAt: string | null
  tags: string[]
  counted: boolean
  gameName?: string | null
  appId?: number | null
}

export interface GameAchievements {
  appId: number
  name: string
  isCurated: boolean
  playtimeMinutes: number
  achievementsTotal: number
  achievementsUnlocked: number
  achievements: Achievement[]
}

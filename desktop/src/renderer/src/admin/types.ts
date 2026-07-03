export interface AdminGame {
  appId: number
  name: string
  isCurated: boolean
  achievementCount: number
  taggedCount: number
}

export interface AdminAchievement {
  id: number
  displayName: string
  description: string | null
  iconUrl: string | null
  isHidden: boolean
  tags: string[]
}

export interface AdminGameDetail {
  appId: number
  name: string
  isCurated: boolean
  vocabulary: string[]
  achievements: AdminAchievement[]
}

export interface GameGroup {
  key: string
  displayName: string
}

export interface SaveEventPayload {
  title: string
  description: string
  bannerUrl: string | null
  startsAt: string
  endsAt: string
  goalCount: number
  targetExternalGameId: string | null
  targetGroupKey: string | null
  badgeName: string
  badgeDescription: string
  badgeRarity: string
  badgeGlyph: string
}

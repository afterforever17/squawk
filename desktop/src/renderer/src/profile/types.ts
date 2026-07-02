export interface ProfileBadge {
  id: number
  name: string
  description: string
  glyph: string | null
  rarity: string
  earnedAt: string
}

export interface Profile {
  userId: number
  displayName: string
  bio: string | null
  avatarUrl: string | null
  createdAt: string
  steamPersona: string | null
  questionnaireCompleted: boolean
  filterPresetName: string | null
  games: number
  achievementsUnlocked: number
  badgesEarned: number
  badges: ProfileBadge[]
}

export type AvatarSource = 'monogram' | 'steam' | 'url'

export interface UpdateProfileRequest {
  displayName: string
  bio: string | null
  avatarSource: AvatarSource
  avatarUrl: string | null
}

export interface BadgeMember {
  appId: number
  name: string
  owned: boolean
  unlocked: number
  total: number
}

export interface Badge {
  id: number
  name: string
  description: string
  glyph: string | null
  rarity: string
  criteriaType: string
  current: number
  goal: number
  earned: boolean
  earnedAt: string | null
  appId: number | null
  gameName: string | null
  gameOwned: boolean | null
  groupName: string | null
  members: BadgeMember[] | null
}

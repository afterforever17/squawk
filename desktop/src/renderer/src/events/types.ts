export interface EventReward {
  name: string
  description: string
  rarity: string
  glyph: string | null
}

export interface CommunityEvent {
  id: number
  title: string
  description: string
  bannerUrl: string | null
  startsAt: string
  endsAt: string
  status: string
  goalCount: number | null
  appId: number | null
  gameName: string | null
  groupName: string | null
  groupKey: string | null
  participantCount: number
  joined: boolean
  joinedAt: string | null
  progress: number
  completedAt: string | null
  reward: EventReward | null
}

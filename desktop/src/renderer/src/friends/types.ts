export interface FriendRow {
  friendshipId: number
  userId: number
  displayName: string
  avatarUrl: string | null
  playstyle: string | null
}

export interface FriendsData {
  friends: FriendRow[]
  incoming: FriendRow[]
  sent: FriendRow[]
}

export interface ActivityEntry {
  id: number
  userName: string
  type: string
  title: string
  createdAt: string
}

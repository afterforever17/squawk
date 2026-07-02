namespace Squawk.Domain.Enums
{
    public enum UserRole { User = 0, Admin = 1 }
    public enum ExternalProvider { Steam = 0, Xbox = 1 }
    public enum FriendshipStatus { Pending = 0, Accepted = 1, Declined = 2, Blocked = 3 }
    public enum BadgeRarity { Common  = 0, Uncommon = 1, Rare = 2, Legendary = 3 }
    public enum BadgeCriteriaType
    {
        TotalAchievementsUnlocked = 0,
        GamesOwned = 1,
        AccountsLinked = 2,
        GameFullyCompleted = 3,
        AchievementsInGame = 4,
        Manual = 5,
        AchievementsInGroup = 6,
        GroupGamesCompleted = 7
    }
    public enum ActivityType
    {
        AchievementUnlocked = 0,
        BadgeEarned = 1,
        GameImported= 2,
        FriendAdded = 3,
        ProfileUpdated = 4,
        GameFullyCompleted = 5
    }
    public enum NotificationType
    {
        FriendRequest = 0,
        FriendRequestAccepted = 1,
        AchievementUnlocked = 2,
        BadgeEarned = 3,
        MessageReceived = 4,
        EventStarting = 5
    }
    public enum EventStatus { Upcoming = 0, Active = 1, Ended = 2 }
}

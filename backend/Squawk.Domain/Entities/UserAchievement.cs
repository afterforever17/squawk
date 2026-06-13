using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class UserAchievement : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public int AchievementId { get; set; }
        public Achievement Achievement { get; set; } = null!;

        public bool IsUnlocked { get; set; }
        public DateTimeOffset? UnlockedAt { get; set; }
        public DateTimeOffset LastSyncedAt { get; set; }
    }
}

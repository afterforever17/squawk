using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class UserBadge : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public int BadgeId { get; set; }
        public Badge Badge { get; set; } = null!;
        public DateTimeOffset EarnedAt { get; set; }
    }
}

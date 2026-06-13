using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class ActivityFeedEntry : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public ActivityType Type { get; set; }
        public string Title { get; set; } = null!;
        public int? TargetId { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
    }
}

using Squawk.Domain.Common;
using Squawk.Domain.Enums;


namespace Squawk.Domain.Entities
{
    public class Notification : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public NotificationType Type { get; set; }
        public string Title { get; set; } = null!;
        public int? TargetId { get; set; }
        public bool IsRead { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
    }
}

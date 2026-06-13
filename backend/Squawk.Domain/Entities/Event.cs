using Squawk.Domain.Common;
using Squawk.Domain.Enums;
using System.ComponentModel.DataAnnotations.Schema;

namespace Squawk.Domain.Entities
{
    public class Event : BaseEntity
    {
        public string Title { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? BannerUrl { get; set; }
        public DateTimeOffset StartsAt { get; set; }
        public DateTimeOffset EndsAt { get; set; }

        [NotMapped]
        public EventStatus Status =>
            DateTimeOffset.UtcNow < StartsAt ? EventStatus.Upcoming
            : DateTimeOffset.UtcNow > EndsAt ? EventStatus.Ended
            : EventStatus.Active;
    }
}

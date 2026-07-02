using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class Badge : BaseEntity
    {
        public string Name { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? IconUrl { get; set; }
        public BadgeRarity Rarity { get; set; }

        public BadgeCriteriaType CriteriaType { get; set; }
        public int CriteriaThreshold { get; set; }
        public string? TargetExternalGameId { get; set; }
        public string? TargetGroupKey { get; set; }

        public ICollection<UserBadge> UserBadges { get; set; } = new List<UserBadge>();
    }
}

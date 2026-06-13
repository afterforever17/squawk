using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class AchievementTag : BaseEntity
    {
        public int AchievementId { get; set; }
        public Achievement Achievement { get; set; } = null!;
        public string Label { get; set; } = null!;
    }
}

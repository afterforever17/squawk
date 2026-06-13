using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class ImportedAchievement : BaseEntity
    {
        public int ImportedGameId { get; set; }
        public ImportedGame ImportedGame { get; set; } = null!;

        public string ApiName { get; set; } = null!;
        public string? DisplayName { get; set; }
        public string? Description { get; set; }
        public bool Achieved { get; set; }
        public DateTimeOffset? UnlockTime { get; set; }
        public DateTimeOffset ImportedAt { get; set; }

        public int? AchievementId { get; set; }
        public Achievement? Achievement { get; set; }
    }
}

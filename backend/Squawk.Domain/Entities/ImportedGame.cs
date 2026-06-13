using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class ImportedGame : BaseEntity
    {
        public int ExternalAccountLinkId { get; set; }
        public ExternalAccountLink ExternalAccountLink { get; set; } = null!;

        public string ExternalGameId { get; set; } = null!;
        public string Name { get; set; } = null!;
        public int PlaytimeForeverMinutes { get; set; }
        public string? IconUrl { get; set; }
        public DateTimeOffset ImportedAt { get; set; }

        public int? GameId { get; set; }
        public Game? Game { get; set; }

        public ICollection<ImportedAchievement> ImportedAchievements { get; set; } = new List<ImportedAchievement>();
    }
}

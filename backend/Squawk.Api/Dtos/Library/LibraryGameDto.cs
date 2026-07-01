namespace Squawk.Api.Dtos.Library
{
    public class LibraryGameDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public int PlaytimeMinutes { get; set; }
        public DateTimeOffset ImportedAt { get; set; }
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }

        public int FilteredUnlocked { get; set; }
        public int FilteredTotal { get; set; }

        public bool IsCurated { get; set; }
    }
}

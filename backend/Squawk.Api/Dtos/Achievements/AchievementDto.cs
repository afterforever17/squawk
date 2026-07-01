namespace Squawk.Api.Dtos.Achievements
{
    public class AchievementDto
    {
        public string ApiName { get; set; } = null!;
        public string DisplayName { get; set; } = null!;
        public string? Description { get; set; }
        public string? IconUrl { get; set; }
        public string? IconGrayUrl { get; set; }
        public bool IsHidden { get; set; }
        public double? GlobalUnlockPercent { get; set; }
        public bool IsUnlocked { get; set; }
        public DateTimeOffset? UnlockedAt { get; set; }
        public List<string> Tags { get; set; } = new();

        public bool Counted{  get; set; }

        public string? GameName { get; set; }
        public int? AppId { get; set; }
    }
}

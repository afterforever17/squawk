namespace Squawk.Api.Dtos.Achievements
{
    public class GameAchievementsDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public bool IsCurated { get; set; }
        public int PlaytimeMinutes { get; set; }
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }
        public List<AchievementDto> Achievements { get; set; } = new();
    }
}

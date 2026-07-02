namespace Squawk.Api.Dtos.Search
{
    public class SearchGameDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }
    }
}

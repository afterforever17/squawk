namespace Squawk.Api.Dtos.Search
{
    public class SearchAchievementDto
    {
        public string DisplayName { get; set; } = null!;
        public string GameName { get; set; } = null!;
        public int AppId { get; set; }
        public bool IsUnlocked { get; set; }
    }
}

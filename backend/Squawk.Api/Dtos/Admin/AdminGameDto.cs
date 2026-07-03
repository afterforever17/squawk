namespace Squawk.Api.Dtos.Admin
{
    public class AdminGameDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public bool IsCurated { get; set; }
        public int AchievementCount { get; set; }
        public int TaggedCount { get; set; }
    }
}

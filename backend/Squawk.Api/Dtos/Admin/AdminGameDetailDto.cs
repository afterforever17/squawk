namespace Squawk.Api.Dtos.Admin
{
    public class AdminGameDetailDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public bool IsCurated { get; set; }
        public List<string> Vocabulary { get; set; } = new();
        public List<AdminAchievementDto> Achievements { get; set; } = new();
    }
}

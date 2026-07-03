namespace Squawk.Api.Dtos.Admin
{
    public class AdminAchievementDto
    {
        public int Id { get; set; }
        public string DisplayName { get; set; } = null!;
        public string? Description { get; set; }
        public string? IconUrl { get; set; }
        public bool IsHidden { get; set; }
        public List<string> Tags { get; set; } = new();
    }
}

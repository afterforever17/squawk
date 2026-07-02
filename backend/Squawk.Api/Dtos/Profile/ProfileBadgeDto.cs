namespace Squawk.Api.Dtos.Profile
{
    public class ProfileBadgeDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? Glyph { get; set; }
        public string Rarity { get; set; } = null!;
        public DateTimeOffset EarnedAt { get; set; }
    }
}

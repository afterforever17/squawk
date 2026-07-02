namespace Squawk.Api.Dtos.Badges
{
    public class BadgeDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? Glyph { get; set; }
        public string Rarity { get; set; } = null!;
        public string CriteriaType { get; set; } = null!;
        public int Current { get; set; }
        public int Goal { get; set; }
        public bool Earned { get; set; }
        public DateTimeOffset? EarnedAt { get; set; }
        public int? AppId { get; set; }
        public string? GameName { get; set; }
        public bool? GameOwned { get; set; }
        public string? GroupName { get; set; }
        public List<BadgeMemberDto>? Members { get; set; }
    }
}

namespace Squawk.Api.Dtos.Search
{
    public class SearchBadgeDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public string Rarity { get; set; } = null!;
        public string? Glyph { get; set; }
        public bool Earned { get; set; }
    }
}

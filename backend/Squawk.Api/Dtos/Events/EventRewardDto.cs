namespace Squawk.Api.Dtos.Events
{
    public class EventRewardDto
    {
        public string Name { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string Rarity { get; set; } = null!;
        public string? Glyph { get; set; }
    }
}

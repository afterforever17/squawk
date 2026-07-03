namespace Squawk.Api.Dtos.Admin
{
    public class SaveEventRequest
    {
        public string Title { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? BannerUrl { get; set; }
        public DateTimeOffset StartsAt { get; set; }
        public DateTimeOffset EndsAt { get; set; }
        public int GoalCount { get; set; }
        public string? TargetExternalGameId { get; set; }
        public string? TargetGroupKey { get; set; }
        public string BadgeName { get; set; } = null!;
        public string BadgeDescription { get; set; } = null!;
        public string BadgeRarity { get; set; } = null!;
        public string BadgeGlyph { get; set; } = null!;
    }
}

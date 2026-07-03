namespace Squawk.Api.Dtos.Events
{
    public class EventDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string? BannerUrl { get; set; }
        public DateTimeOffset StartsAt { get; set; }
        public DateTimeOffset EndsAt { get; set; }
        public string Status { get; set; } = null!;
        public int? GoalCount { get; set; }
        public int? AppId { get; set; }
        public string? GameName { get; set; }
        public string? GroupName { get; set; }
        public string? GroupKey { get; set; }
        public int ParticipantCount { get; set; }
        public bool Joined { get; set; }
        public DateTimeOffset? JoinedAt { get; set; }
        public int Progress { get; set; }
        public DateTimeOffset? CompletedAt { get; set; }
        public EventRewardDto? Reward { get; set; }
    }
}

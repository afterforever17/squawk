namespace Squawk.Api.Dtos.Profile
{
    public class ProfileDto
    {
        public int UserId { get; set; }
        public string DisplayName { get; set; } = null!;
        public string? Bio { get; set; }
        public string? AvatarUrl { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public string? SteamPersona { get; set; }
        public bool QuestionnaireCompleted { get; set; }
        public string? FilterPresetName { get; set; }
        public int Games { get; set; }
        public int AchievementsUnlocked { get; set; }
        public int BadgesEarned { get; set; }
        public List<ProfileBadgeDto> Badges { get; set; } = new();
    }
}

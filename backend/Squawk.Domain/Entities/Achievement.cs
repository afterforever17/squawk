using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class Achievement : BaseEntity
    {
        public int GameId { get; set; }
        public Game Game { get; set; } = null!;

        public string ApiName { get; set; } = null!;
        public string DisplayName { get; set; } = null!;
        public string? Description { get; set; }
        public string? IconUrl { get; set; }
        public string? IconGrayUrl { get; set; }
        public bool isHidden { get; set; }
        public double? GlobalUnlockPercent { get; set; }

        public ICollection<AchievementTag> Tags { get; set; } = new List<AchievementTag>();
        public ICollection<UserAchievement> UserAchievements { get; set; } = new List<UserAchievement>();
    }
}

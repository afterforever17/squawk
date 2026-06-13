using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class GamerProfile : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public string? Bio {  get; set; }
        public string? AvatarUrl { get; set; }

        public bool QuestionnareCompleted { get; set; }
        public string? FilterPresetName { get; set; }
        public string? IgnoredTagsJson { get; set; }

        public DateTimeOffset UpdatedAt { get; set; }
    }
}

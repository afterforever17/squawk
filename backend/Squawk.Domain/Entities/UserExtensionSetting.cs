using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class UserExtensionSetting : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; }
        public int InstalledExtensionId { get; set; }
        public InstalledExtension InstalledExtension { get; set; } = null!;

        public bool IsEnabled { get; set; }
        public string? ConfigJson { get; set; }
    }
}

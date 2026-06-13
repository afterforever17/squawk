using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class InstalledExtension : BaseEntity
    {
        public string Key { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string Version { get; set; } = null!;
        public string ManifestJson { get; set; } = null!;
        public bool IsAvailable { get; set; }
        public DateTimeOffset InstalledAt { get; set; }

        public ICollection<UserExtensionSetting> UserSettings { get; set; } = new List<UserExtensionSetting>();
    }
}

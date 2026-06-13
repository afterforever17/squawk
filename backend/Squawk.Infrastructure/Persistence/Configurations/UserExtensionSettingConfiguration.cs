using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class UserExtensionSettingConfiguration : IEntityTypeConfiguration<UserExtensionSetting>
    {
        public void Configure(EntityTypeBuilder<UserExtensionSetting> b)
        {
            b.HasIndex(x => new { x.UserId, x.InstalledExtensionId }).IsUnique();

            b.HasOne(x => x.User).WithMany(u => u.ExtensionSettings)
             .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);

            b.HasOne(x => x.InstalledExtension).WithMany(e => e.UserSettings)
             .HasForeignKey(x => x.InstalledExtensionId).OnDelete(DeleteBehavior.Cascade);
        }
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class InstalledExtensionConfiguration : IEntityTypeConfiguration<InstalledExtension>
    {
        public void Configure(EntityTypeBuilder<InstalledExtension> b)
        {
            b.Property(x => x.Key).IsRequired().HasMaxLength(128);
            b.Property(x => x.Name).IsRequired().HasMaxLength(128);
            b.Property(x => x.Version).IsRequired().HasMaxLength(32);
            b.Property(x => x.ManifestJson).IsRequired();
            b.HasIndex(x => x.Key).IsUnique();
        }
    }
}

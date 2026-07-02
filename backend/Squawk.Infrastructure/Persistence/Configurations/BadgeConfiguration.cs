using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class BadgeConfiguration : IEntityTypeConfiguration<Badge>
    {
        public void Configure(EntityTypeBuilder<Badge> b)
        {
            b.Property(x => x.Name).IsRequired().HasMaxLength(64);
            b.Property(x => x.Description).IsRequired().HasMaxLength(256);
            b.Property(x => x.Rarity).HasConversion<string>().HasMaxLength(16);
            b.Property(x => x.CriteriaType).HasConversion<string>().HasMaxLength(32);
            b.Property(x => x.TargetExternalGameId).HasMaxLength(32);
            b.Property(x => x.TargetGroupKey).HasMaxLength(32);
            b.HasIndex(x => x.Name).IsUnique();
        }
    }
}

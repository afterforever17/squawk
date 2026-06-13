using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class AchievementTagConfiguration : IEntityTypeConfiguration<AchievementTag>
    {
        public void Configure(EntityTypeBuilder<AchievementTag> b)
        {
            b.Property(t => t.Label).IsRequired().HasMaxLength(48);
            b.HasIndex(t => new { t.AchievementId, t.Label }).IsUnique();
        }
    }
}

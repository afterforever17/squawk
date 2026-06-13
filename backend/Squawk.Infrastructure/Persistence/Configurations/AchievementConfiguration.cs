using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class AchievementConfiguration : IEntityTypeConfiguration<Achievement>
    {
        public void Configure(EntityTypeBuilder<Achievement> b)
        {
            b.Property(a => a.ApiName).IsRequired().HasMaxLength(256);
            b.Property(a => a.DisplayName).IsRequired().HasMaxLength(256);
            b.HasIndex(a => new { a.GameId, a.ApiName }).IsUnique();

            b.HasOne(a => a.Game)
             .WithMany(g => g.Achievements)
             .HasForeignKey(a => a.GameId)
             .OnDelete(DeleteBehavior.Cascade);

            b.HasMany(a => a.Tags)
             .WithOne(t => t.Achievement)
             .HasForeignKey(t => t.AchievementId)
             .OnDelete(DeleteBehavior.Cascade);
        }
    }
}

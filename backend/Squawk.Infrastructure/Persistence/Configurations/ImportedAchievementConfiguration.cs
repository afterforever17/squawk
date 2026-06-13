using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class ImportedAchievementConfiguration : IEntityTypeConfiguration<ImportedAchievement>
    {
        public void Configure(EntityTypeBuilder<ImportedAchievement> b)
        {
            b.Property(x => x.ApiName).IsRequired().HasMaxLength(256);
            b.HasIndex(x => new { x.ImportedGameId, x.ApiName }).IsUnique();

            b.HasOne(x => x.ImportedGame).WithMany(g => g.ImportedAchievements)
             .HasForeignKey(x => x.ImportedGameId).OnDelete(DeleteBehavior.Cascade);

            b.HasOne(x => x.Achievement).WithMany()
             .HasForeignKey(x => x.AchievementId).OnDelete(DeleteBehavior.SetNull);
        }
    }
}

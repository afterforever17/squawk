using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class UserAchievementConfiguration : IEntityTypeConfiguration<UserAchievement>
    {
        public void Configure(EntityTypeBuilder<UserAchievement> b)
        {
            b.HasIndex(ua => new { ua.UserId, ua.AchievementId }).IsUnique();

            b.HasOne(ua => ua.User)
             .WithMany(u => u.Achievements)
             .HasForeignKey(ua => ua.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            b.HasOne(ua => ua.Achievement)
             .WithMany(a => a.UserAchievements)
             .HasForeignKey(ua => ua.AchievementId)
             .OnDelete(DeleteBehavior.Cascade);
        }
    }
}

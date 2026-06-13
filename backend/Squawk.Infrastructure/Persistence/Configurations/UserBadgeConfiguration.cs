using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class UserBadgeConfiguration : IEntityTypeConfiguration<UserBadge>
    {
        public void Configure(EntityTypeBuilder<UserBadge> b)
        {
            b.HasIndex(x => new { x.UserId, x.BadgeId }).IsUnique();

            b.HasOne(x => x.User).WithMany(u => u.Badges)
             .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(x => x.Badge).WithMany(bd => bd.UserBadges)
             .HasForeignKey(x => x.BadgeId).OnDelete(DeleteBehavior.Cascade);
        }
    }
}

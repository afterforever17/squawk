using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class EventConfiguration : IEntityTypeConfiguration<Event>
    {
        public void Configure(EntityTypeBuilder<Event> b)
        {
            b.Property(x => x.Title).IsRequired().HasMaxLength(128);
            b.Property(x => x.Description).IsRequired().HasMaxLength(1024);
            b.Property(x => x.TargetExternalGameId).HasMaxLength(32);
            b.Property(x => x.TargetGroupKey).HasMaxLength(32);
            b.HasOne(x => x.RewardBadge).WithMany()
                .HasForeignKey(x => x.RewardBadgeId).OnDelete(DeleteBehavior.Restrict);
            b.Ignore(x => x.Status);
        }
    }
}

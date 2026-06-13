using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class ActivityFeedEntryConfiguration : IEntityTypeConfiguration<ActivityFeedEntry>
    {
        public void Configure(EntityTypeBuilder<ActivityFeedEntry> b)
        {
            b.Property(x => x.Type).HasConversion<string>().HasMaxLength(32);
            b.Property(x => x.Title).IsRequired().HasMaxLength(256);
            b.HasIndex(x => new { x.UserId, x.CreatedAt });

            b.HasOne(x => x.User).WithMany(u => u.Activity)
             .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        }
    }
}

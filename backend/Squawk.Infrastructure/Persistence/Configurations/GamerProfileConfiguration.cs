using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class GamerProfileConfiguration : IEntityTypeConfiguration<GamerProfile>
    {
        public void Configure(EntityTypeBuilder<GamerProfile> b)
        {
            b.Property(p => p.Bio).HasMaxLength(1000);
            b.Property(p => p.FilterPresetName).HasMaxLength(64);
            b.HasIndex(p => p.UserId).IsUnique();
        }
    }
}

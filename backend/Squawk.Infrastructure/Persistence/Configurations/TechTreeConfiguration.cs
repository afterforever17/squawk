using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class TechTreeConfiguration : IEntityTypeConfiguration<TechTree>
    {
        public void Configure(EntityTypeBuilder<TechTree> b)
        {
            b.Property(x => x.Name).IsRequired().HasMaxLength(128);
            b.Property(x => x.Slug).IsRequired().HasMaxLength(128);
            b.HasIndex(x => x.Slug).IsUnique();
        }
    }
}

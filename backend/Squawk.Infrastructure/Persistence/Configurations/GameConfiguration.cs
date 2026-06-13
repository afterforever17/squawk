using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class GameConfiguration : IEntityTypeConfiguration<Game>
    {
        public void Configure(EntityTypeBuilder<Game> b)
        {
            b.Property(g => g.Provider).HasConversion<string>().HasMaxLength(16);
            b.Property(g => g.ExternalGameId).IsRequired().HasMaxLength(32);
            b.Property(g => g.Name).IsRequired().HasMaxLength(256);
            b.HasIndex(g => new { g.Provider, g.ExternalGameId }).IsUnique();
        }
    }
}

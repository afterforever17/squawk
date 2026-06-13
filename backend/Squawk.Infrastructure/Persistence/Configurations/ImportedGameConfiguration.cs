using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class ImportedGameConfiguration : IEntityTypeConfiguration<ImportedGame>
    {
        public void Configure(EntityTypeBuilder<ImportedGame> b)
        {
            b.Property(x => x.ExternalGameId).IsRequired().HasMaxLength(32);
            b.Property(x => x.Name).IsRequired().HasMaxLength(256);
            b.HasIndex(x => new { x.ExternalAccountLinkId, x.ExternalGameId }).IsUnique();

            b.HasOne(x => x.ExternalAccountLink).WithMany(l => l.ImportedGames)
             .HasForeignKey(x => x.ExternalAccountLinkId).OnDelete(DeleteBehavior.Cascade);

            b.HasOne(x => x.Game).WithMany()
             .HasForeignKey(x => x.GameId).OnDelete(DeleteBehavior.SetNull);
        }
    }
}

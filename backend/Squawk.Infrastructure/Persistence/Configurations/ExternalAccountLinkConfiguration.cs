using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class ExternalAccountLinkConfiguration : IEntityTypeConfiguration<ExternalAccountLink>
    {
        public void Configure(EntityTypeBuilder<ExternalAccountLink> b)
        {
            b.Property(x => x.Provider).HasConversion<string>().HasMaxLength(16);
            b.Property(x => x.ExternalId).IsRequired().HasMaxLength(32);
            b.HasIndex(x => new { x.Provider, x.ExternalId }).IsUnique();

            b.HasOne(x => x.User)
             .WithMany(u => u.ExternalAccounts)
             .HasForeignKey(x => x.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        }
    }
}

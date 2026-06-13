using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class TechTreeNodeConfiguration : IEntityTypeConfiguration<TechTreeNode>
    {
        public void Configure(EntityTypeBuilder<TechTreeNode> b)
        {
            b.Property(x => x.Title).IsRequired().HasMaxLength(128);

            b.HasOne(x => x.TechTree).WithMany(t => t.Nodes)
             .HasForeignKey(x => x.TechTreeId).OnDelete(DeleteBehavior.Cascade);

            b.HasOne(x => x.ParentNode).WithMany(x => x.Children)
             .HasForeignKey(x => x.ParentNodeId).OnDelete(DeleteBehavior.Restrict);

            b.HasOne(x => x.Game).WithMany()
             .HasForeignKey(x => x.GameId).OnDelete(DeleteBehavior.SetNull);
        }
    }
}

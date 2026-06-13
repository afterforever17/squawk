using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class TechTree : BaseEntity
    {
        public string Name { get; set; } = null!;
        public string Slug { get; set; } = null!;
        public string? Description { get; set; }

        public ICollection<TechTreeNode> Nodes { get; set; } = new List<TechTreeNode>();
    }
}

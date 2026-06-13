using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class TechTreeNode : BaseEntity
    {
        public int TechTreeId { get; set; }
        public TechTree TechTree { get; set; } = null!;

        public int? ParentNodeId { get; set; }
        public TechTreeNode? ParentNode { get; set; }
        public ICollection<TechTreeNode> Children { get; set; } = new List<TechTreeNode>();

        public string Title { get; set; } = null!;
        public int SortOrder { get; set; }
        public int? GameId { get; set; }
        public Game? Game { get; set; }

        public double PositionX { get; set; }
        public double PositionY { get; set; }
    }
}

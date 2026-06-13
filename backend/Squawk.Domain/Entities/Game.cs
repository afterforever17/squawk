using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class Game : BaseEntity
    {
        public ExternalProvider Provider { get; set; }
        public string ExternalGameId { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string? IconUrl { get; set; }
        public string? HeaderImageUrl { get; set; }
        public bool IsCurated { get; set; }

        public ICollection<Achievement> Achievements { get; set; } = new List<Achievement>();
    }
}

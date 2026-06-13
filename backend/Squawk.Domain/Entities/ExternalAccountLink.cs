using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class ExternalAccountLink : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public ExternalProvider Provider { get; set; }
        public string ExternalId { get; set; } = null!;
        public string? ExternalUsername { get; set; }
        public DateTimeOffset LinkedAt { get; set; }
        public DateTimeOffset? LastImportedAt { get; set; }

        public ICollection<ImportedGame> ImportedGames { get; set; } = new List<ImportedGame>();
    }
}

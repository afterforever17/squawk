using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class ProviderGame
    {
        public string ExternalGameId { get; set; } = null!;
        public string Name { get; set; } = null!;
        public int PlaytimeMinutes { get; set; }
        public IReadOnlyList<ProviderAchievement> Achievements { get; set; } = [];
    }
}

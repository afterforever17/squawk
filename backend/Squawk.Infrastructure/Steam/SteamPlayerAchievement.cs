using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Steam
{
    public class SteamPlayerAchievement
    {
        public string ApiName { get; set; } = null!;
        public bool Achieved { get; set; }
        public DateTimeOffset? UnlockedAt { get; set; }
    }
}

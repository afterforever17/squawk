using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Steam
{
    public class SteamOwnedGame
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public int PlaytimeMinutes { get; set; }
        public bool HasStats { get; set; }
        public string? IconHash { get; set; }
    }
}

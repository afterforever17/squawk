using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Badges
{
    public class UserBadgeStats
    {
        public int TotalUnlocked { get; set; }
        public int GamesOwned { get; set; }
        public int AccountsLinked { get; set; }
        public Dictionary<string, GameStats> PerGame { get; set; } = new();
    }
}

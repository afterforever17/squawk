using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Steam
{
    public class SteamGlobalAchievementPercent
    {
        public string ApiName { get; set; } = null!;
        public double Percent { get; set; }
    }
}

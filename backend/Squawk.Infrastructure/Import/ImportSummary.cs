using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class ImportSummary
    {
        public int GamesImported { get; set; }
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }
        public int GamesSkipped { get; set; }
        public int BadgesEarned { get; set; }
    }
}

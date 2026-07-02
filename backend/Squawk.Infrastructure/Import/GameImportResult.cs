using Squawk.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class GameImportResult
    {
        public Game Game { get; set; } = null!;
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }
        public bool IsNewGame { get; set; }
        public int NewUnlocks { get; set; }
        public string? NewUnlockName { get; set; }
    }
}

using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Events
{
    public class UnlockedAchievement
    {
        public string AppId { get; set; } = null!;
        public DateTimeOffset? UnlockedAt { get; set; }
    }
}

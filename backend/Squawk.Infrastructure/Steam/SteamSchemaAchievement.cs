using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Steam
{
    public class SteamSchemaAchievement
    {
        public string ApiName { get; set; } = null!;
        public string DisplayName { get; set; } = null!;
        public string? Description { get; set; }
        public string? IconUrl { get; set; }
        public string? IconGrayUrl { get; set; }
        public bool IsHidden { get; set; }
    }
}

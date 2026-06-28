using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Steam
{
    public class SteamGameSchema
    {
        public string GameName { get; set; } = null!;
        public IReadOnlyList<SteamSchemaAchievement> Achievements { get; set; } = [];

    }
}

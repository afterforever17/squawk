using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Domain.Common
{
    public static class GameGroups
    {
        public static readonly IReadOnlyDictionary<string, GameGroup> All =
        new Dictionary<string, GameGroup>
        {
            ["forza_horizon"] = new GameGroup
            {
                DisplayName = "Forza Horizon series",
                AppIds = new[] { "1293830", "1551360", "2483190" }
            }
        };
    }
}

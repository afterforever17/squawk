using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Domain.Common
{
    public class GameGroup
    {
        public string DisplayName { get; set; } = null!;
        public IReadOnlyList<string> AppIds { get; set; } = Array.Empty<string>();
    }
}

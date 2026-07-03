using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Domain.Common
{
    public class TagVocabulary
    {
        public static readonly IReadOnlyList<string> All = 
            ["unobtainable", "singleplayer", "online", "dlc", "coop", "grindy", "tryhard"];
    }
}

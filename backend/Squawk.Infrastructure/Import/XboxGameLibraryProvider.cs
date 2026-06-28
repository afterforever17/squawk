using Squawk.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class XboxGameLibraryProvider : IGameLibraryProvider
    {
        public ExternalProvider Provider => ExternalProvider.Xbox;

        public Task<IReadOnlyList<ProviderGame>> FetchGamesAsync(string externalId, IReadOnlyList<int> appIds, CancellationToken ct = default)
        {
            throw new NotSupportedException("Xbox import is not implemented yet");
        }
    }
}

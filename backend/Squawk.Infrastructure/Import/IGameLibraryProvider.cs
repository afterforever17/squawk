using Squawk.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public interface IGameLibraryProvider
    {
        ExternalProvider Provider { get; }

        Task<IReadOnlyList<ProviderGame>> FetchGamesAsync(string externalId, IReadOnlyList<int> appIds, CancellationToken ct = default);
    }
}

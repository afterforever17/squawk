using Microsoft.Extensions.Logging;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Steam;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class SteamGameLibraryProvider : IGameLibraryProvider
    {
        private readonly ISteamWebApiClient _steam;
        private readonly ILogger<SteamGameLibraryProvider> _logger;

        public SteamGameLibraryProvider(ISteamWebApiClient steam, ILogger<SteamGameLibraryProvider> logger)
        {
            _steam = steam;
            _logger = logger;
        }

        public ExternalProvider Provider => ExternalProvider.Steam;

        public async Task<IReadOnlyList<ProviderGame>> FetchGamesAsync(string externalId, IReadOnlyList<int> appIds, CancellationToken ct = default)
        {
            var owned = await _steam.GetOwnedGamesAsync(externalId, ct);
            var ownedById = owned.ToDictionary(g => g.AppId);

            var games = new List<ProviderGame>();

            foreach (var appId in appIds.Distinct())
            {
                if (!ownedById.TryGetValue(appId, out var ownedGame))
                    continue;

                try
                {
                    var schema = await _steam.GetSchemaForGameAsync(appId, ct);
                    var unlocks = await _steam.GetPlayerAchievementsAsync(externalId, appId, ct);
                    var unlockByApiName = unlocks.ToDictionary(u => u.ApiName);
                    var rarity = await _steam.GetGlobalAchievementPercentagesForGameAsync(appId, ct);
                    var rarityByApiName = rarity.ToDictionary(r => r.ApiName);

                    var achievements = new List<ProviderAchievement>();
                    foreach (var def in schema.Achievements)
                    {
                        unlockByApiName.TryGetValue(def.ApiName, out var unlock);
                        achievements.Add(new ProviderAchievement
                        {
                            ApiName = def.ApiName,
                            DisplayName = string.IsNullOrEmpty(def.DisplayName) ? def.ApiName : def.DisplayName,
                            Description = def.Description,
                            IconUrl = def.IconUrl,
                            IconGrayUrl = def.IconGrayUrl,
                            IsHidden = def.IsHidden,
                            IsUnlocked = unlock?.Achieved ?? false,
                            UnlockedAt = unlock?.UnlockedAt,
                            GlobalUnlockPercent = rarityByApiName.TryGetValue(def.ApiName, out var rp) ? rp.Percent : null
                        });
                    }

                    games.Add(new ProviderGame
                    {
                        ExternalGameId = appId.ToString(),
                        Name = ownedGame.Name,
                        PlaytimeMinutes = ownedGame.PlaytimeMinutes,
                        Achievements = achievements
                    });
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Skpping Steam app {AppId} during import", appId);
                }
            }

            return games;
        }
    }
}

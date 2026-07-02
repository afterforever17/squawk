using Microsoft.EntityFrameworkCore;
using Squawk.Domain.Entities;
using Squawk.Infrastructure.Badges;
using Squawk.Infrastructure.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Import
{
    public class LibraryImportService
    {
        private readonly SquawkDbContext _db;
        private readonly IEnumerable<IGameLibraryProvider> _providers;
        private readonly BadgeService _badgeService;

        public LibraryImportService(SquawkDbContext db, IEnumerable<IGameLibraryProvider> providers, BadgeService badgeService)
        {
            _db = db;
            _providers = providers;
            _badgeService = badgeService;
        }

        public async Task<ImportSummary> ImportAsync(ExternalAccountLink link, IReadOnlyList<int> appIds, CancellationToken ct = default)
        {
            var provider = _providers.Single(p => p.Provider == link.Provider);
            var games = await provider.FetchGamesAsync(link.ExternalId, appIds, ct);

            var totalAchievements = 0;
            var unlockedAchievements = 0;

            foreach (var game in games)
            {
                var (total, unlocked) = await ImportGameAsync(link, game, ct);
                totalAchievements += total;
                unlockedAchievements += unlocked;
            }

            link.LastImportedAt = DateTimeOffset.UtcNow;
            await  _db.SaveChangesAsync();

            var badgesEarned = await _badgeService.AwardAsync(link.UserId, ct);

            return new ImportSummary
            {
                GamesImported = games.Count,
                AchievementsTotal = totalAchievements,
                AchievementsUnlocked = unlockedAchievements,
                GamesSkipped = appIds.Distinct().Count() - games.Count(),
                BadgesEarned = badgesEarned
            };
        }

        private async Task<(int total, int unlocked)> ImportGameAsync(ExternalAccountLink link, ProviderGame providerGame, CancellationToken ct)
        {
            var game = await _db.Games.FirstOrDefaultAsync(
                g => g.Provider == link.Provider && g.ExternalGameId == providerGame.ExternalGameId, ct);

            if (game is null)
            {
                game = new Game
                {
                    Provider = link.Provider,
                    ExternalGameId = providerGame.ExternalGameId,
                    Name = providerGame.Name,
                    IsCurated = false,
                };
                _db.Games.Add(game);
            }

            var importedGame = await _db.ImportedGames.FirstOrDefaultAsync(
                ig => ig.ExternalAccountLinkId == link.Id && ig.ExternalGameId == providerGame.ExternalGameId, ct);

            if (importedGame is null)
            {
                importedGame = new ImportedGame
                {
                    ExternalAccountLink = link,
                    ExternalGameId = providerGame.ExternalGameId,
                };
                _db.ImportedGames.Add(importedGame);
            }

            importedGame.Game = game;
            importedGame.Name = providerGame.Name;
            importedGame.PlaytimeForeverMinutes = providerGame.PlaytimeMinutes;
            importedGame.ImportedAt = DateTimeOffset.UtcNow;

            var existingAchievements = game.Id == 0
            ? new Dictionary<string, Achievement>()
            : await _db.Achievements.Where(a => a.GameId == game.Id)
                .ToDictionaryAsync(a => a.ApiName, ct);

            var existingImported = importedGame.Id == 0
                ? new Dictionary<string, ImportedAchievement>()
                : await _db.ImportedAchievements.Where(ia => ia.ImportedGameId == importedGame.Id)
                    .ToDictionaryAsync(ia => ia.ApiName, ct);

            var existingUserAchievements = game.Id == 0
                ? new Dictionary<int, UserAchievement>()
                : await _db.UserAchievements
                    .Where(ua => ua.UserId == link.UserId && ua.Achievement.GameId == game.Id)
                    .ToDictionaryAsync(ua => ua.AchievementId, ct);

            var unlocked = 0;

            foreach (var pa in providerGame.Achievements)
            {
                if(!existingAchievements.TryGetValue(pa.ApiName, out var achievement))
                {
                    achievement = new Achievement
                    {
                        Game = game,
                        ApiName = pa.ApiName,
                        DisplayName = pa.DisplayName,
                        Description = pa.Description,
                        IconUrl = pa.IconUrl,
                        IconGrayUrl = pa.IconGrayUrl,
                        IsHidden = pa.IsHidden,
                    };
                    _db.Achievements.Add(achievement);
                    existingAchievements[pa.ApiName] = achievement;
                }

                achievement.GlobalUnlockPercent = pa.GlobalUnlockPercent;

                if (!existingImported.TryGetValue(pa.ApiName, out var imported))
                {
                    imported = new ImportedAchievement
                    {
                        ImportedGame = importedGame,
                        ApiName = pa.ApiName
                    };
                    _db.ImportedAchievements.Add(imported);
                }

                imported.Achievement = achievement;
                imported.DisplayName = pa.DisplayName;
                imported.Description = pa.Description;
                imported.Achieved = pa.IsUnlocked;
                imported.UnlockTime = pa.UnlockedAt;
                imported.ImportedAt = DateTimeOffset.UtcNow;

                UserAchievement? userAchievement = null;
                if (achievement.Id != 0)
                    existingUserAchievements.TryGetValue(achievement.Id, out userAchievement);

                if (userAchievement is null)
                {
                    userAchievement = new UserAchievement
                    {
                        UserId = link.UserId,
                        Achievement = achievement
                    };
                    _db.UserAchievements.Add(userAchievement);
                }

                userAchievement.IsUnlocked = pa.IsUnlocked;
                userAchievement.UnlockedAt = pa.UnlockedAt;
                userAchievement.LastSyncedAt = DateTimeOffset.UtcNow;

                if (pa.IsUnlocked) unlocked++;
            }

            return (providerGame.Achievements.Count, unlocked);
        }
    }
}

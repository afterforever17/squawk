using Microsoft.EntityFrameworkCore;
using Squawk.Domain.Entities;
using Squawk.Infrastructure.Badges;
using Squawk.Infrastructure.Persistence;
using Squawk.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;
using Squawk.Infrastructure.Events;

namespace Squawk.Infrastructure.Import
{
    public class LibraryImportService
    {
        private readonly SquawkDbContext _db;
        private readonly IEnumerable<IGameLibraryProvider> _providers;
        private readonly BadgeService _badgeService;
        private readonly EventService _eventService;

        public LibraryImportService(SquawkDbContext db, IEnumerable<IGameLibraryProvider> providers, BadgeService badgeService, EventService eventService)
        {
            _db = db;
            _providers = providers;
            _badgeService = badgeService;
            _eventService = eventService;
        }

        public async Task<ImportSummary> ImportAsync(ExternalAccountLink link, IReadOnlyList<int> appIds, CancellationToken ct = default)
        {
            var provider = _providers.Single(p => p.Provider == link.Provider);
            var games = await provider.FetchGamesAsync(link.ExternalId, appIds, ct);

            var results = new List<GameImportResult>();


            foreach (var game in games)
            {
                results.Add(await ImportGameAsync(link, game, ct));
            }

            link.LastImportedAt = DateTimeOffset.UtcNow;
            await  _db.SaveChangesAsync(ct);

            var feedEntries = BuildFeedEntries(link.UserId, results);
            if(feedEntries.Count > 0)
            {
                _db.ActivityFeedEntries.AddRange(feedEntries);
                await _db.SaveChangesAsync(ct);
            }

            var badgesEarned = await _badgeService.AwardAsync(link.UserId, ct);
            await _eventService.EvaluateAsync(link.UserId, ct);

            return new ImportSummary
            {
                GamesImported = games.Count,
                AchievementsTotal = results.Sum(r => r.AchievementsTotal),
                AchievementsUnlocked = results.Sum(r => r.AchievementsUnlocked),
                GamesSkipped = appIds.Distinct().Count() - games.Count(),
                BadgesEarned = badgesEarned
            };
        }

        private async Task<GameImportResult> ImportGameAsync(ExternalAccountLink link, ProviderGame providerGame, CancellationToken ct)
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

            var isNewGame = importedGame is null;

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
            var newUnlocks = 0;
            string? newUnlockName = null;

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

                var wasUnlocked = userAchievement?.IsUnlocked ?? false;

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

                if (pa.IsUnlocked && !wasUnlocked)
                {
                    newUnlocks++;
                    newUnlockName = pa.DisplayName;
                }
            }

            return new GameImportResult
            {
                Game = game,
                AchievementsTotal = providerGame.Achievements.Count,
                AchievementsUnlocked = unlocked,
                IsNewGame = isNewGame,
                NewUnlocks = newUnlocks,
                NewUnlockName = newUnlocks == 1 ? newUnlockName : null,
            };
        }

        private static List<ActivityFeedEntry> BuildFeedEntries(int userId, List<GameImportResult> results)
        {
            var now = DateTimeOffset.UtcNow;
            var entries = new List<ActivityFeedEntry>();

            foreach (var result in results)
            {
                if (result.IsNewGame)
                    entries.Add(new ActivityFeedEntry
                    {
                        UserId = userId,
                        Type = ActivityType.GameImported,
                        Title = $"added {result.Game.Name} to their library",
                        TargetId = result.Game.Id,
                        CreatedAt = now
                    });

                if (result.NewUnlocks == 1 && result.NewUnlockName is not null)
                    entries.Add(new ActivityFeedEntry
                    {
                        UserId = userId,
                        Type = ActivityType.AchievementUnlocked,
                        Title = $"unlocked {result.NewUnlockName} in {result.Game.Name}",
                        TargetId = result.Game.Id,
                        CreatedAt = now
                    });
                else if (result.NewUnlocks > 1)
                    entries.Add(new ActivityFeedEntry
                    {
                        UserId = userId,
                        Type = ActivityType.AchievementUnlocked,
                        Title = $"unlocked {result.NewUnlocks} achievements in {result.Game.Name}",
                        TargetId = result.Game.Id,
                        CreatedAt = now
                    });

                if (result.NewUnlocks > 0
                && result.AchievementsTotal > 0
                && result.AchievementsUnlocked == result.AchievementsTotal)
                    entries.Add(new ActivityFeedEntry
                    {
                        UserId = userId,
                        Type = ActivityType.GameFullyCompleted,
                        Title = $"reached 100% in {result.Game.Name}",
                        TargetId = result.Game.Id,
                        CreatedAt = now
                    });
            }

            return entries;
        }
    }
}

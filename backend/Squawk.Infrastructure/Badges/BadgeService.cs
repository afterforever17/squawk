using Microsoft.EntityFrameworkCore;
using Squawk.Domain.Common;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Badges
{
    public class BadgeService
    {
        private readonly SquawkDbContext _db;

        public BadgeService(SquawkDbContext db)
        {
            _db = db;
        }

        public async Task<UserBadgeStats> LoadStatsAsync(int userId, CancellationToken ct = default)
        {
            var totalUnlocked = await _db.UserAchievements
                .CountAsync(ua => ua.UserId == userId && ua.IsUnlocked, ct);

            var accountsLinked = await _db.ExternalAccountLinks
                .CountAsync(l => l.UserId == userId, ct);

            var gamesOwned = await _db.ImportedGames
                .CountAsync(ig => ig.ExternalAccountLink.UserId == userId, ct);

            var perGame = await _db.ImportedGames
                .Where(ig => ig.ExternalAccountLink.UserId == userId && ig.GameId != null)
                .Select(ig => new
                {
                    AppId = ig.Game!.ExternalGameId,
                    Total = ig.Game!.Achievements.Count(),
                    Unlocked = ig.Game!.Achievements
                        .Count(a => a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked)),
                })
                .ToListAsync(ct);

            return new UserBadgeStats
            {
                TotalUnlocked = totalUnlocked,
                GamesOwned = gamesOwned,
                AccountsLinked = accountsLinked,
                PerGame = perGame.ToDictionary(
                    g => g.AppId,
                    g => new GameStats { Unlocked = g.Unlocked, Total = g.Total })
            };
        }

        public static (int Current, int Goal) Evaluate(Badge badge, UserBadgeStats stats)
        {
            switch (badge.CriteriaType)
            {
                case BadgeCriteriaType.TotalAchievementsUnlocked:
                    return (stats.TotalUnlocked, badge.CriteriaThreshold);

                case BadgeCriteriaType.GamesOwned:
                    return (stats.GamesOwned, badge.CriteriaThreshold);

                case BadgeCriteriaType.AccountsLinked:
                    return (stats.AccountsLinked, badge.CriteriaThreshold);

                case BadgeCriteriaType.GameFullyCompleted:
                    {
                        var game = StatsFor(stats, badge.TargetExternalGameId);
                        return (game.Unlocked, game.Total);
                    }

                case BadgeCriteriaType.AchievementsInGame:
                    {
                        var game = StatsFor(stats, badge.TargetExternalGameId);
                        return (game.Unlocked, badge.CriteriaThreshold);
                    }

                case BadgeCriteriaType.AchievementsInGroup:
                    {
                        var unlocked = MembersOf(badge).Sum(appId => StatsFor(stats, appId).Unlocked);
                        return (unlocked, badge.CriteriaThreshold);
                    }

                case BadgeCriteriaType.GroupGamesCompleted:
                    {
                        var completed = MembersOf(badge).Count(appId =>
                        {
                            var game = StatsFor(stats, appId);
                            return game.Total > 0 && game.Unlocked >= game.Total;
                        });
                        return (completed, badge.CriteriaThreshold);
                    }

                default:
                    return (0, 0);
            }
        }

        public static bool IsMet(int current, int goal)
        {
            return goal > 0 && current >= goal;
        }

        public async Task<int> AwardAsync(int userId, CancellationToken ct = default)
        {
            var stats = await LoadStatsAsync(userId, ct);

            var earnedIds = await _db.UserBadges
                .Where(ub => ub.UserId == userId)
                .Select(ub => ub.BadgeId)
                .ToListAsync(ct);
            var earned = earnedIds.ToHashSet();

            var badges = await _db.Badges.ToListAsync(ct);

            var awarded = 0;
            foreach (var badge in badges)
            {
                if (badge.CriteriaType == BadgeCriteriaType.Manual) continue;
                if (earned.Contains(badge.Id)) continue;

                var (current, goal) = Evaluate(badge, stats);
                if (!IsMet(current, goal)) continue;

                _db.UserBadges.Add(new UserBadge
                {
                    UserId = userId,
                    BadgeId = badge.Id,
                    EarnedAt = DateTimeOffset.UtcNow
                });

                _db.ActivityFeedEntries.Add(new ActivityFeedEntry
                {
                    UserId = userId,
                    Type = ActivityType.BadgeEarned,
                    Title = $"earned the {badge.Name} badge",
                    TargetId = badge.Id,
                    CreatedAt = DateTimeOffset.UtcNow
                });

                awarded++;
            }

            if (awarded > 0) await _db.SaveChangesAsync(ct);
            return awarded;
        }

        private static GameStats StatsFor(UserBadgeStats stats, string? appId)
        {
            return appId is not null && stats.PerGame.TryGetValue(appId, out var game) ? game : new GameStats();
        }

        private static IReadOnlyList<string> MembersOf(Badge badge)
        {
            return badge.TargetGroupKey is not null && GameGroups.All.TryGetValue(badge.TargetGroupKey, out var group) ? group.AppIds : Array.Empty<string>();
        }
    }
}

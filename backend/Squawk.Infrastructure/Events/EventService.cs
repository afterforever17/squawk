using Microsoft.EntityFrameworkCore;
using Squawk.Domain.Common;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Events
{
    public class EventService
    {
        private readonly SquawkDbContext _db;

        public EventService(SquawkDbContext db)
        {
            _db = db;
        }

        public async Task<IReadOnlyList<UnlockedAchievement>> LoadUnlocksAsync(int userId, CancellationToken ct = default)
        {
            return await _db.UserAchievements
                .Where(ua => ua.UserId == userId && ua.IsUnlocked)
                .Select(ua => new UnlockedAchievement
                {
                    AppId = ua.Achievement.Game.ExternalGameId,
                    UnlockedAt = ua.UnlockedAt
                })
                .ToListAsync(ct);
        }

        public static int CountInWindow(IReadOnlyList<UnlockedAchievement> unlocks, Event ev, DateTimeOffset joinedAt)
        {
            var windowStart = joinedAt > ev.StartsAt ? joinedAt : ev.StartsAt;
            var scope = ScopeOf(ev);

            return unlocks.Count(u =>
                u.UnlockedAt is not null
                && u.UnlockedAt >= windowStart
                && u.UnlockedAt <= ev.EndsAt
                && (scope is null || scope.Contains(u.AppId)));
        }

        public async Task<int> EvaluateAsync(int userId, CancellationToken ct = default)
        {
            var participations = await _db.UserEvents
                .Include(ue => ue.Event)
                .ThenInclude(e => e.RewardBadge)
                .Where(ue => ue.UserId == userId && ue.CompletedAt == null)
                .ToListAsync(ct);

            if (participations.Count == 0) return 0;

            var unlocks = await LoadUnlocksAsync(userId, ct);

            var earnedIds = await _db.UserBadges
                .Where(ub => ub.UserId == userId)
                .Select(ub => ub.BadgeId)
                .ToListAsync(ct);
            var earned = earnedIds.ToHashSet();

            var completed = 0;
            foreach (var participation in participations)
            {
                var ev = participation.Event;
                if (ev.GoalCount is not int goal || goal <= 0) continue;
                if (CountInWindow(unlocks, ev, participation.JoinedAt) < goal) continue;

                participation.CompletedAt = DateTimeOffset.UtcNow;
                completed++;

                if (ev.RewardBadgeId is int badgeId && !earned.Contains(badgeId))
                {
                    _db.UserBadges.Add(new UserBadge
                    {
                        UserId = userId,
                        BadgeId = badgeId,
                        EarnedAt = DateTimeOffset.UtcNow
                    });
                    earned.Add(badgeId);

                    if (ev.RewardBadge is not null)
                        _db.ActivityFeedEntries.Add(new ActivityFeedEntry
                        {
                            UserId = userId,
                            Type = ActivityType.BadgeEarned,
                            Title = $"earned the {ev.RewardBadge.Name} badge",
                            TargetId = badgeId,
                            CreatedAt = DateTimeOffset.UtcNow
                        });
                }
            }

            if (completed > 0) await _db.SaveChangesAsync(ct);
            return completed;
        }

        private static HashSet<string>? ScopeOf(Event ev)
        {
            if (ev.TargetExternalGameId is not null)
                return new HashSet<string> { ev.TargetExternalGameId };

            if (ev.TargetGroupKey is not null)
                return GameGroups.All.TryGetValue(ev.TargetGroupKey, out var group)
                    ? group.AppIds.ToHashSet()
                    : new HashSet<string>();

            return null;
        }
    }
}

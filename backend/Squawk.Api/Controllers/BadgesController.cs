using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Badges;
using Squawk.Domain.Common;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Badges;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BadgesController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly BadgeService _badgeService;

        public BadgesController(SquawkDbContext db, BadgeService badgeService)
        {
            _db = db;
            _badgeService = badgeService;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<List<BadgeDto>>> GetAll()
        {
            var userId = CurrentUserId;

            var stats = await _badgeService.LoadStatsAsync(userId);

            var earned = await _db.UserBadges
                .Where(ub => ub.UserId == userId)
                .ToDictionaryAsync(ub => ub.BadgeId, ub => ub.EarnedAt);

            var badges = await _db.Badges.ToListAsync();

            var targetAppIds = badges
                .Where(b => b.TargetExternalGameId != null)
                .Select(b => b.TargetExternalGameId!)
                .Concat(badges
                    .Where(b => b.TargetGroupKey != null && GameGroups.All.ContainsKey(b.TargetGroupKey))
                    .SelectMany(b => GameGroups.All[b.TargetGroupKey!].AppIds))
                .Distinct()
                .ToList();

            var gameNames = await _db.Games
                .Where(g => targetAppIds.Contains(g.ExternalGameId))
                .ToDictionaryAsync(g => g.ExternalGameId, g => g.Name);

            var result = new List<BadgeDto>();

            foreach(var badge in badges)
            {
                var isEarned = earned.TryGetValue(badge.Id, out var earnedAt);

                if (badge.CriteriaType == BadgeCriteriaType.Manual && !isEarned) continue;

                var (current, goal) = BadgeService.Evaluate(badge, stats);

                var dto = new BadgeDto
                {
                    Id = badge.Id,
                    Name = badge.Name,
                    Description = badge.Description,
                    Glyph = badge.IconUrl,
                    Rarity = badge.Rarity.ToString(),
                    CriteriaType = badge.CriteriaType.ToString(),
                    Current = current,
                    Goal = goal,
                    Earned = isEarned,
                    EarnedAt = isEarned ? earnedAt : null
                };

                if (badge.TargetExternalGameId is not null)
                {
                    dto.AppId = int.Parse(badge.TargetExternalGameId);
                    dto.GameName = gameNames.GetValueOrDefault(badge.TargetExternalGameId, badge.TargetExternalGameId);
                    dto.GameOwned = stats.PerGame.ContainsKey(badge.TargetExternalGameId);
                }

                if (badge.TargetGroupKey is not null && GameGroups.All.TryGetValue(badge.TargetGroupKey, out var group))
                {
                    dto.GroupName = group.DisplayName;
                    dto.Members = group.AppIds.Select(appId =>
                    {
                        var owned = stats.PerGame.TryGetValue(appId, out var gameStats);
                        return new BadgeMemberDto
                        {
                            AppId = int.Parse(appId),
                            Name = gameNames.GetValueOrDefault(appId, appId),
                            Owned = owned,
                            Unlocked = owned ? gameStats!.Unlocked : 0,
                            Total = owned ? gameStats!.Total : 0
                        };
                    }).ToList();
                }

                result.Add(dto);
            }

            return Ok(result);
        }
    }
}

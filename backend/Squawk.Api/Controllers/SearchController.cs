using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Search;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SearchController : ControllerBase
    {
        private const int PerCategory = 3;

        private readonly SquawkDbContext _db;

        public SearchController(SquawkDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<SearchResultsDto>> Search([FromQuery] string? q)
        {
            var term = q?.Trim().ToLower() ?? "";
            if (term.Length < 2)
                return Ok(new SearchResultsDto());

            var userId = CurrentUserId;

            var trackedGameIds = _db.ImportedGames
                .Where(ig => ig.ExternalAccountLink.UserId == userId && ig.GameId != null)
                .Select(ig => ig.GameId!.Value);

            var gameRows = await _db.ImportedGames
                .Where(ig => ig.ExternalAccountLink.UserId == userId
                        && ig.GameId != null
                        && ig.Name.ToLower().Contains(term))
                .OrderBy(ig => ig.Name)
                .Take(PerCategory)
                .Select(ig => new
                {
                    ig.ExternalGameId,
                    ig.Name,
                    Total = ig.Game!.Achievements.Count,
                    Unlocked = ig.Game!.Achievements
                        .Count(a => a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked))
                })
                .ToListAsync();

            var achievementRows = await _db.Achievements
               .Where(a => trackedGameIds.Contains(a.GameId)
                   && a.DisplayName.ToLower().Contains(term))
               .OrderBy(a => a.DisplayName)
               .Take(PerCategory)
               .Select(a => new
               {
                    a.DisplayName,
                    GameName = a.Game.Name,
                    a.Game.ExternalGameId,
                    IsUnlocked = a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked)
               })
               .ToListAsync();

            var players = await _db.Users
                .Where(u => u.Id != userId && u.DisplayName.ToLower().Contains(term))
                .OrderBy(u => u.DisplayName)
                .Take(PerCategory)
                .Select(u => new SearchPlayerDto
                {
                    UserId = u.Id,
                    DisplayName = u.DisplayName,
                    Playstyle = _db.GamerProfiles
                        .Where(p => p.UserId == u.Id && p.QuestionnareCompleted)
                        .Select(p => p.FilterPresetName)
                        .FirstOrDefault()
                })
                .ToListAsync();

            var badgeRows = await _db.Badges
                .Where(b => b.Name.ToLower().Contains(term)
                    && (b.CriteriaType != BadgeCriteriaType.Manual
                        || _db.UserBadges.Any(ub => ub.BadgeId == b.Id && ub.UserId == userId)))
                .OrderBy(b => b.Name)
                .Take(PerCategory)
                .Select(b => new
                {
                    b.Id,
                    b.Name,
                    b.Rarity,
                    b.IconUrl,
                    Earned = _db.UserBadges.Any(ub => ub.BadgeId == b.Id && ub.UserId == userId)
                })
                .ToListAsync();

            return Ok(new SearchResultsDto
            {
                Games = gameRows.Select(r => new SearchGameDto
                {
                    AppId = int.Parse(r.ExternalGameId),
                    Name = r.Name,
                    AchievementsTotal = r.Total,
                    AchievementsUnlocked = r.Unlocked
                }).ToList(),

                Achievements = achievementRows.Select(r => new SearchAchievementDto
                {
                    DisplayName = r.DisplayName,
                    GameName = r.GameName,
                    AppId = int.Parse(r.ExternalGameId),
                    IsUnlocked = r.IsUnlocked
                }).ToList(),

                Players = players,

                Badges = badgeRows.Select(r => new SearchBadgeDto
                {
                    Id = r.Id,
                    Name = r.Name,
                    Rarity = r.Rarity.ToString(),
                    Glyph = r.IconUrl,
                    Earned = r.Earned
                }).ToList()
            });
        }
    }
}

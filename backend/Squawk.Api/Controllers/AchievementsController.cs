using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Achievements;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AchievementsController : ControllerBase
    {
        private readonly SquawkDbContext _db;

        public AchievementsController(SquawkDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<AchievementDto>>> GetAll()
        {
            var userId = CurrentUserId;

            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);
            var ignored = PersonalizationFilter.ParseIgnored(profile.IgnoredTagsJson);

            var rows = await _db.UserAchievements
                .Where(ua => ua.UserId == userId && ua.IsUnlocked)
                .Select(ua => new
                {
                    ua.Achievement.ApiName,
                    ua.Achievement.DisplayName,
                    ua.Achievement.Description,
                    ua.Achievement.IconUrl,
                    ua.Achievement.IconGrayUrl,
                    ua.Achievement.IsHidden,
                    ua.Achievement.GlobalUnlockPercent,
                    ua.UnlockedAt,
                    GameName = ua.Achievement.Game.Name,
                    ExternalGameId = ua.Achievement.Game.ExternalGameId,
                    Tags = ua.Achievement.Tags.Select(t => t.Label).ToList()
                })
                .ToListAsync();

            var achievements = rows
                .Select(r => new AchievementDto
                {
                    ApiName = r.ApiName,
                    DisplayName = r.DisplayName,
                    Description = r.Description,
                    IconUrl = r.IconUrl,
                    IconGrayUrl = r.IconGrayUrl,
                    IsHidden = r.IsHidden,
                    GlobalUnlockPercent = r.GlobalUnlockPercent,
                    IsUnlocked = true,
                    UnlockedAt = r.UnlockedAt,
                    Tags = r.Tags,
                    Counted = PersonalizationFilter.isCounted(r.Tags, ignored),
                    GameName = r.GameName,
                    AppId = int.Parse(r.ExternalGameId)
                })
                .ToList();

            return Ok(achievements);
        }
    }
}

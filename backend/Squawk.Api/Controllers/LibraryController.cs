using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Library;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;
using Squawk.Api.Dtos.Achievements;
using Squawk.Domain.Enums;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LibraryController : ControllerBase
    {
        private readonly SquawkDbContext _db;

        public LibraryController(SquawkDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<LibraryGameDto>>> GetLibrary()
        {
            var userId = CurrentUserId;
            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);
            var ignored = PersonalizationFilter.ParseIgnored(profile.IgnoredTagsJson);

            var rows = await _db.ImportedGames
                .Where(ig => ig.ExternalAccountLink.UserId == userId && ig.GameId != null)
                .Select(ig => new
                {
                    ig.ExternalGameId,
                    ig.Name,
                    ig.PlaytimeForeverMinutes,
                    ig.ImportedAt,
                    AchievementsTotal = ig.Game!.Achievements.Count,
                    AchievementsUnlocked = ig.Game!.Achievements
                        .Count(a => a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked)),
                    FilteredTotal = ig.Game!.Achievements
                        .Count(a => !a.Tags.Any(t => ignored.Contains(t.Label))),
                    FilteredUnlocked = ig.Game!.Achievements
                        .Count(a => a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked)
                                    && !a.Tags.Any(t => ignored.Contains(t.Label))),
                    IsCurated = ig.Game!.IsCurated
                })
                .ToListAsync();

            var library = rows
                .Select(r => new LibraryGameDto
                {
                    AppId = int.Parse(r.ExternalGameId),
                    Name = r.Name,
                    PlaytimeMinutes = r.PlaytimeForeverMinutes,
                    ImportedAt = r.ImportedAt,
                    AchievementsTotal = r.AchievementsTotal,
                    AchievementsUnlocked = r.AchievementsUnlocked,
                    FilteredTotal= r.FilteredTotal,
                    FilteredUnlocked= r.FilteredUnlocked,
                    IsCurated= r.IsCurated,
                })
                .ToList();

            return Ok(library);
        }

        [HttpGet("{appId:int}")]
        public async Task<ActionResult<GameAchievementsDto>> GetGameAchievements(int appId)
        {
            var userId = CurrentUserId;
            var externalGameId = appId.ToString();

            var importedGame = await _db.ImportedGames
                .Where(ig => ig.ExternalAccountLink.UserId == userId && ig.GameId != null && ig.ExternalGameId == externalGameId)
                .Select(ig => new { ig.GameId, ig.Name, ig.PlaytimeForeverMinutes, ig.Game!.IsCurated })
                .FirstOrDefaultAsync();

            if (importedGame is null) return NotFound();

            var catalogue = await _db.Achievements
                .Where(a => a.GameId == importedGame.GameId)
                .Select(a => new
                {
                    a.Id,
                    a.ApiName,
                    a.DisplayName,
                    a.Description,
                    a.IconUrl,
                    a.IconGrayUrl,
                    a.IsHidden,
                    a.GlobalUnlockPercent,
                    Tags = a.Tags.Select(t => t.Label).ToList()
                })
                .ToListAsync();

            var progress = await _db.UserAchievements
                .Where(ua => ua.UserId == userId && ua.Achievement.GameId == importedGame.GameId)
                .Select(ua => new { ua.AchievementId, ua.IsUnlocked, ua.UnlockedAt })
                .ToDictionaryAsync(ua => ua.AchievementId);

            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);
            var ignored = PersonalizationFilter.ParseIgnored(profile.IgnoredTagsJson);

            var achievements = catalogue
                .Select(a =>
                {
                    progress.TryGetValue(a.Id, out var p);
                    var unlocked = p?.IsUnlocked ?? false;
                    return new AchievementDto
                    {
                        ApiName = a.ApiName,
                        DisplayName = a.DisplayName,
                        Description = a.Description,
                        IconUrl = a.IconUrl,
                        IconGrayUrl = a.IconGrayUrl,
                        IsHidden = a.IsHidden,
                        GlobalUnlockPercent = a.GlobalUnlockPercent,
                        IsUnlocked = unlocked,
                        UnlockedAt = unlocked ? p?.UnlockedAt : null,
                        Tags = a.Tags,
                        Counted = PersonalizationFilter.isCounted(a.Tags, ignored)
                    };
                })
                .ToList();

            return Ok(new GameAchievementsDto
            {
                AppId = appId,
                Name = importedGame.Name,
                IsCurated = importedGame.IsCurated,
                PlaytimeMinutes = importedGame.PlaytimeForeverMinutes,
                AchievementsTotal = achievements.Count,
                AchievementsUnlocked = achievements.Count(a => a.IsUnlocked),
                Achievements = achievements
            });
        }
    }
}

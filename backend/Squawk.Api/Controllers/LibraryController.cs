using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Library;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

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
                        .Count(a => a.UserAchievements.Any(ua => ua.UserId == userId && ua.IsUnlocked))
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
                    AchievementsUnlocked = r.AchievementsUnlocked
                })
                .ToList();

            return Ok(library);
        }
    }
}

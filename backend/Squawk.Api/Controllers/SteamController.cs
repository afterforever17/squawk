using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Steam;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using Squawk.Infrastructure.Steam;
using System.Security.Claims;
using Squawk.Infrastructure.Import;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SteamController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly ISteamOpenIdService _openId;
        private readonly ISteamWebApiClient _steamApi;
        private readonly LibraryImportService _importService;

        public SteamController(SquawkDbContext db, ISteamOpenIdService openId, ISteamWebApiClient steamApi, LibraryImportService importService)
        {
            _db = db;
            _openId = openId;
            _steamApi = steamApi;
            _importService = importService;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet("login-url")]
        public ActionResult<SteamLoginUrlDto> GetLoginUrl()
        {
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var returnUrl = $"{baseUrl}/api/steam/openid-return";

            return Ok(new SteamLoginUrlDto
            {
                LoginUrl = _openId.BuildLoginUrl(returnUrl, baseUrl),
                ReturnUrl = returnUrl
            });
        }

        [HttpPost("complete-link")]
        public async Task<ActionResult<SteamConnectionDto>> CompleteLink(CompleteSteamLinkRequestDto req)
        {
            var steamId = await _openId.VerifyAndGetSteamIdAsync(req.ReturnUrl);
            if(steamId is null)
                return BadRequest(new { message = "Could not verify the Steam sign-in. Please try again." });

            var userId = CurrentUserId;

            var existing = await _db.ExternalAccountLinks
                .FirstOrDefaultAsync(l => l.UserId == userId && l.Provider == ExternalProvider.Steam);

            if(existing is not null && existing.ExternalId != steamId)
                return Conflict(new { message = "Your account is already linked to a different Steam account. Disconnect it first." });

            var claimedByOther = await _db.ExternalAccountLinks
                .AnyAsync(l => l.Provider == ExternalProvider.Steam
                            && l.ExternalId == steamId
                            && l.UserId != userId);
            if(claimedByOther)
                return Conflict(new { message = "That Steam account is already linked to another Squawk account." });

            var persona = await _steamApi.GetPersonaNameAsync(steamId);

            if(existing is null)
            {
                existing = new ExternalAccountLink
                {
                    UserId = userId,
                    Provider = ExternalProvider.Steam,
                    ExternalId = steamId,
                    LinkedAt = DateTimeOffset.UtcNow
                };
                _db.ExternalAccountLinks.Add(existing);
            }

            existing.ExternalUsername = persona;
            await _db.SaveChangesAsync();

            return Ok(ToDto(existing));
        }

        [HttpGet("connection")]
        public async Task<ActionResult<SteamConnectionDto>> GetConnection()
        {
            var userId = CurrentUserId;
            var link = await _db.ExternalAccountLinks
                .FirstOrDefaultAsync(l => l.UserId == userId && l.Provider == ExternalProvider.Steam);

            return Ok(link is null ? new SteamConnectionDto { Connected = false } : ToDto(link));
        }

        [HttpGet("owned-games")]
        public async Task<ActionResult<IReadOnlyList<SteamOwnedGameDto>>> GetOwnedGames()
        {
            var userId = CurrentUserId;

            var link = await _db.ExternalAccountLinks
                .FirstOrDefaultAsync(l => l.UserId == userId && l.Provider == ExternalProvider.Steam);
            if (link is null)
                return BadRequest(new { message = "Connect your Steam account first." });

            try
            {
                var games = await _steamApi.GetOwnedGamesAsync(link.ExternalId);

                var dtos = new List<SteamOwnedGameDto>();
                foreach (var game in games)
                {
                    dtos.Add(new SteamOwnedGameDto
                    {
                        AppId = game.AppId,
                        Name = game.Name,
                        PlaytimeMinutes = game.PlaytimeMinutes,
                        HasStats = game.HasStats,
                        IconHash = game.IconHash
                    });
                }

                return Ok(dtos);
            }
            catch
            {
                return StatusCode(502, new { message = "Couldn't load your Steam games. Please try again." });
            }
        }

        [HttpPost("import")]
        public async Task<ActionResult<ImportSummaryDto>> ImportGames(ImportGamesRequestDto req)
        {
            var userId = CurrentUserId;

            var link = await _db.ExternalAccountLinks.FirstOrDefaultAsync(l => l.UserId == userId && l.Provider == ExternalProvider.Steam);
            if (link is null) return BadRequest(new { messge = "Connect your Steam account first." });

            try
            {
                var summary = await _importService.ImportAsync(link, req.AppIds);

                return Ok(new ImportSummaryDto
                {
                    GamesImported = summary.GamesImported,
                    AchievementsTotal = summary.AchievementsTotal,
                    AchievementsUnlocked = summary.AchievementsUnlocked,
                    GamesSkipped = summary.GamesSkipped,
                    BadgesEarned = summary.BadgesEarned,
                });
            }
            catch
            {
                return StatusCode(502, new { message = "Couldn't import your Steam games. Please try again," });
            }
        }

        [HttpDelete("connection")]
        public async Task<IActionResult> Disconnect()
        {
            var userId = CurrentUserId;

            var link = await _db.ExternalAccountLinks
                .FirstOrDefaultAsync(l => l.UserId == userId && l.Provider == ExternalProvider.Steam);
            if (link is null) return NoContent();

            var autoBadges = await _db.UserBadges
                .Where(ub => ub.UserId == userId && ub.Badge.CriteriaType != BadgeCriteriaType.Manual)
                .ToListAsync();
            _db.UserBadges.RemoveRange(autoBadges);

            var unlocked = await _db.UserAchievements
                .Where(ua => ua.UserId == userId)
                .ToListAsync();
            _db.UserAchievements.RemoveRange(unlocked);

            var activity = await _db.ActivityFeedEntries
                .Where(a => a.UserId == userId)
                .ToListAsync();
            _db.ActivityFeedEntries.RemoveRange(activity);

            _db.ExternalAccountLinks.Remove(link);

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [AllowAnonymous]
        [HttpGet("openid-return")]
        public ContentResult OpenIdReturn()
        {
            const string html =
                "<!doctype html><html><head><meta charset=\"utf-8\"><title>Squawk</title></head>" +
                "<body style=\"background:#211F1C;color:#EDE6D6;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0\">" +
                "<p>Steam verified — you can close this window.</p></body></html>";
            return Content(html, "text/html");
        }


        private static SteamConnectionDto ToDto(ExternalAccountLink link) => new()
        {
            Connected = true,
            ExternalId = link.ExternalId,
            ExternalUsername = link.ExternalUsername,
            LinkedAt = link.LinkedAt,
            LastImportedAt = link.LastImportedAt
        };
    }
}

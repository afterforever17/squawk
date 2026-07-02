using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Profile;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using Squawk.Infrastructure.Steam;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly ISteamWebApiClient _steamApi;

        public ProfileController(SquawkDbContext db, ISteamWebApiClient steamApi)
        {
            _db = db;
            _steamApi = steamApi;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<ProfileDto>> GetMine()
        {
            var dto = await BuildProfileAsync(CurrentUserId);
            return dto is null ? Unauthorized() : Ok(dto);
        }

        [HttpGet("{userId:int}")]
        public async Task<ActionResult<ProfileDto>> GetByUserId(int userId)
        {
            var dto = await BuildProfileAsync(userId);
            return dto is null ? NotFound() : Ok(dto);
        }

        [HttpPatch]
        public async Task<ActionResult<ProfileDto>> Update(UpdateProfileRequest req)
        {
            var userId = CurrentUserId;

            var displayName = req.DisplayName?.Trim();
            if (string.IsNullOrEmpty(displayName))
                return BadRequest(new { message = "Display name can't be empty." });
            if(displayName.Length > 32)
                return BadRequest(new { message = "Display name is limited to 32 characters." });

            var bio = string.IsNullOrWhiteSpace(req.Bio) ? null : req.Bio.Trim();
            if (bio is not null && bio.Length > 120)
                return BadRequest(new { message = "The motto is limited to 120 characters." });

            string? avatarUrl;
            switch (req.AvatarSource)
            {
                case "monogram":
                    avatarUrl = null;
                    break;

                case "steam":
                    var steamId = await _db.ExternalAccountLinks
                        .Where(l => l.UserId == userId && l.Provider == ExternalProvider.Steam)
                        .Select(l => l.ExternalId)
                        .FirstOrDefaultAsync();
                    if(steamId is null)
                        return BadRequest(new { message = "Link a Steam account first to use its avatar." });
                    avatarUrl = await _steamApi.GetAvatarUrlAsync(steamId);
                    if (avatarUrl is null)
                        return BadRequest(new { message = "Couldn't fetch your Steam avatar right now. Try again later." });
                    break;

                case "url":
                    var url = req.AvatarUrl?.Trim();
                    if (string.IsNullOrEmpty(url)
                        || !Uri.TryCreate(url, UriKind.Absolute, out var parsed)
                        || (parsed.Scheme != Uri.UriSchemeHttps && parsed.Scheme != Uri.UriSchemeHttps))
                        return BadRequest(new { message = "That doesn't look like a valid image URL." });
                    avatarUrl = url;
                    break;

                default:
                    return BadRequest(new { message = "Unknown avatar source." });
            }

            var user = await _db.Users.FirstAsync(u => u.Id == userId);
            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);

            user.DisplayName = displayName;
            profile.Bio = bio;
            profile.AvatarUrl = avatarUrl;
            profile.UpdatedAt = DateTimeOffset.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(await BuildProfileAsync(userId));
        }

        private async Task<ProfileDto?> BuildProfileAsync(int userId)
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null) return null;

            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);

            var steamPersona = await _db.ExternalAccountLinks
                .Where(l => l.UserId == userId && l.Provider == ExternalProvider.Steam)
                .Select(l => l.ExternalUsername)
                .FirstOrDefaultAsync();

            var games = await _db.ImportedGames
                .CountAsync(g => g.ExternalAccountLink.UserId == userId);

            var achievementsUnlocked = await _db.UserAchievements
                .CountAsync(a => a.UserId == userId && a.IsUnlocked);

            var earned = await _db.UserBadges
                .Where(ub => ub.UserId == userId)
                .Select(ub => new { ub.EarnedAt, ub.Badge })
                .ToListAsync();

            var badges = earned
                .OrderByDescending(e => e.Badge.Rarity)
                .ThenByDescending(e => e.EarnedAt)
                .Select(e => new ProfileBadgeDto
                {
                    Id = e.Badge.Id,
                    Name = e.Badge.Name,
                    Description = e.Badge.Description,
                    Glyph = e.Badge.IconUrl,
                    Rarity = e.Badge.Rarity.ToString(),
                    EarnedAt = e.EarnedAt
                })
                .ToList();

            return new ProfileDto
            {
                UserId = userId,
                DisplayName = user.DisplayName,
                Bio = profile.Bio,
                AvatarUrl = profile.AvatarUrl,
                CreatedAt = user.CreatedAt,
                SteamPersona = steamPersona,
                QuestionnaireCompleted = profile.QuestionnareCompleted,
                FilterPresetName = profile.FilterPresetName,
                Games = games,
                AchievementsUnlocked = achievementsUnlocked,
                BadgesEarned = badges.Count,
                Badges = badges,
            };
        }

    }
}

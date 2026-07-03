using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Admin;
using Squawk.Domain.Common;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using Squawk.Infrastructure.Steam;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public class AdminController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly ISteamWebApiClient _steamApi;

        public AdminController(SquawkDbContext db, ISteamWebApiClient steamApi)
        {
            _db = db;
            _steamApi = steamApi;
        }

        [HttpGet("catalogue")]
        public async Task<ActionResult<List<AdminGameDto>>> GetCatalogue()
        {
            var games = await _db.Games
                .OrderBy(g => g.Name)
                .Select(g => new
                {
                    g.ExternalGameId,
                    g.Name,
                    g.IsCurated,
                    AchievementCount = g.Achievements.Count(),
                    TaggedCount = g.Achievements.Count(a => a.Tags.Any())
                })
                .ToListAsync();

            var dtos = games.Select(g => new AdminGameDto
            {
                AppId = int.Parse(g.ExternalGameId),
                Name = g.Name,
                IsCurated = g.IsCurated,
                AchievementCount = g.AchievementCount,
                TaggedCount = g.TaggedCount
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost("catalogue")]
        public async Task<ActionResult<AdminGameDto>> AddGame(AddGameRequest req)
        {
            if (req.AppId <= 0)
                return BadRequest(new { message = "Enter a valid app id." });

            var externalId = req.AppId.ToString();
            if (await _db.Games.AnyAsync(g => g.ExternalGameId == externalId))
                return BadRequest(new { message = "This game is already in the catalogue" });

            SteamGameSchema schema;
            try
            {
                schema = await _steamApi.GetSchemaForGameAsync(req.AppId);
            }
            catch
            {
                return StatusCode(502, new { message = "Couldn't fetch that app id. Check the id and try again." });
            }

            var storeName = await _steamApi.GetStoreNameAsync(req.AppId);
            var name = !string.IsNullOrWhiteSpace(storeName) ? storeName : schema.GameName;

            if (string.IsNullOrWhiteSpace(name))
                return BadRequest(new { message = "No game found for that app id." });

            var game = new Game
            {
                Provider = ExternalProvider.Steam,
                ExternalGameId = externalId,
                Name = name,
                IsCurated = false
            };

            foreach (var a in schema.Achievements)
            {
                game.Achievements.Add(new Achievement
                {
                    ApiName = a.ApiName,
                    DisplayName = a.DisplayName,
                    Description = a.Description,
                    IconUrl = a.IconUrl,
                    IconGrayUrl = a.IconGrayUrl,
                    IsHidden = a.IsHidden
                });
            }

            _db.Games.Add(game);
            await _db.SaveChangesAsync();

            return Ok(new AdminGameDto
            {
                AppId = req.AppId,
                Name = game.Name,
                IsCurated = false,
                AchievementCount = game.Achievements.Count,
                TaggedCount = 0
            });
        }

        [HttpGet("catalogue/{appId:int}")]
        public async Task<ActionResult<AdminGameDetailDto>> GetGame(int appId)
        {
            var externalId = appId.ToString();
            
            var game = await _db.Games
                .Where(g => g.ExternalGameId == externalId)
                .Select(g => new AdminGameDetailDto
                {
                    AppId = appId,
                    Name = g.Name,
                    IsCurated = g.IsCurated,
                    Achievements = g.Achievements
                        .OrderBy(a => a.Id)
                        .Select(a => new AdminAchievementDto
                        {
                            Id = a.Id,
                            DisplayName = a.DisplayName,
                            Description = a.Description,
                            IconUrl = a.IconUrl,
                            IsHidden = a.IsHidden,
                            Tags = a.Tags.Select(t => t.Label).ToList()
                        })
                        .ToList()
                })
                .FirstOrDefaultAsync();

            if (game is null) return NotFound();

            game.Vocabulary = TagVocabulary.All.ToList();
            return Ok(game);
        }

        [HttpPut("achievements/{id:int}/tags")]
        public async Task<IActionResult> ToggleTag(int id, ToggleTagRequest req)
        {
            var label = req.Label.Trim().ToLowerInvariant();
            if (!TagVocabulary.All.Contains(label))
                return BadRequest(new { message = "That tag is not in the vocabulary." });

            var exists = await _db.Achievements.AnyAsync(a => a.Id == id);
            if (!exists) return NotFound();

            var existing = await _db.AchievementTags
                .FirstOrDefaultAsync(t => t.AchievementId == id && t.Label == label);

            if (req.Enabled && existing is null)
                _db.AchievementTags.Add(new AchievementTag { AchievementId = id, Label = label });
            else if (!req.Enabled && existing is not null)
                _db.AchievementTags.Remove(existing);
            else
                return NoContent();

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("achievements/{id:int}/description")]
        public async Task<IActionResult> SetDescription(int id, UpdateDescriptionRequest req)
        {
            var achievement = await _db.Achievements.FindAsync(id);
            if (achievement is null) return NotFound();

            if (!achievement.IsHidden)
                return BadRequest(new { message = "Only hidden achievements can be given a description." });

            var text = req.Description?.Trim();
            achievement.Description = string.IsNullOrEmpty(text) ? null : text;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("catalogue/{appId:int}/curated")]
        public async Task<IActionResult> SetCurated(int appId, SetCuratedRequest req)
        {
            var externalId = appId.ToString();
            var game = await _db.Games.FirstOrDefaultAsync(g => g.ExternalGameId == externalId);
            if (game is null) return NotFound();

            if (req.IsCurated)
            {
                var untagged = await _db.Achievements
                    .CountAsync(a => a.GameId == game.Id && !a.Tags.Any());
                if (untagged > 0)
                    return BadRequest(new
                    {
                        message = untagged == 1
                            ? "1 achievement still needs a tag."
                            : $"{untagged} achievements still need a tag."
                    });
            }

            game.IsCurated = req.IsCurated;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("groups")]
        public ActionResult<List<GameGroupDto>> GetGroups()
        {
            var groups = GameGroups.All
                .Select(g => new GameGroupDto { Key = g.Key, DisplayName = g.Value.DisplayName })
                .ToList();

            return Ok(groups);
        }

        [HttpPost("events")]
        public async Task<IActionResult> CreateEvent(SaveEventRequest req)
        {
            var error = await ValidateEventAsync(req);
            if (error is not null) return BadRequest(new { message = error });

            var badgeName = req.BadgeName.Trim();
            if (await _db.Badges.AnyAsync(b => b.Name == badgeName))
                return BadRequest(new { message = "A badge with that name already exists." });

            var ev = new Event
            {
                Title = req.Title.Trim(),
                Description = req.Description.Trim(),
                BannerUrl = string.IsNullOrWhiteSpace(req.BannerUrl) ? null : req.BannerUrl.Trim(),
                StartsAt = req.StartsAt,
                EndsAt = req.EndsAt,
                GoalCount = req.GoalCount,
                TargetExternalGameId = req.TargetExternalGameId,
                TargetGroupKey = req.TargetGroupKey,
                RewardBadge = new Badge
                {
                    Name = badgeName,
                    Description = req.BadgeDescription.Trim(),
                    IconUrl = req.BadgeGlyph,
                    Rarity = Enum.Parse<BadgeRarity>(req.BadgeRarity),
                    CriteriaType = BadgeCriteriaType.Manual,
                    CriteriaThreshold = 0
                }
            };

            _db.Events.Add(ev);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("events/{id:int}")]
        public async Task<IActionResult> UpdateEvent(int id, SaveEventRequest req)
        {
            var ev = await _db.Events
                .Include(e => e.RewardBadge)
                .FirstOrDefaultAsync(e => e.Id == id);
            if (ev is null) return NotFound();

            if (ev.Status == EventStatus.Ended)
                return BadRequest(new { message = "An ended event can no longer be edited." });

            var error = await ValidateEventAsync(req);
            if (error is not null) return BadRequest(new { message = error });

            if (ev.Status == EventStatus.Active)
            {
                var lockedChanged =
                    ev.StartsAt != req.StartsAt
                    || ev.EndsAt != req.EndsAt
                    || ev.GoalCount != req.GoalCount
                    || ev.TargetExternalGameId != req.TargetExternalGameId
                    || ev.TargetGroupKey != req.TargetGroupKey
                    || (ev.RewardBadge is not null
                        && (ev.RewardBadge.Name != req.BadgeName.Trim()
                            || ev.RewardBadge.Description != req.BadgeDescription.Trim()
                            || ev.RewardBadge.Rarity.ToString() != req.BadgeRarity
                            || ev.RewardBadge.IconUrl != req.BadgeGlyph));

                if (lockedChanged)
                    return BadRequest(new { message = "The event has started. Only the title, description and banner can change." });
            }

            ev.Title = req.Title.Trim();
            ev.Description = req.Description.Trim();
            ev.BannerUrl = string.IsNullOrWhiteSpace(req.BannerUrl) ? null : req.BannerUrl.Trim();

            if (ev.Status == EventStatus.Upcoming)
            {
                ev.StartsAt = req.StartsAt;
                ev.EndsAt = req.EndsAt;
                ev.GoalCount = req.GoalCount;
                ev.TargetExternalGameId = req.TargetExternalGameId;
                ev.TargetGroupKey = req.TargetGroupKey;

                if (ev.RewardBadge is not null)
                {
                    var badgeName = req.BadgeName.Trim();
                    if (badgeName != ev.RewardBadge.Name
                        && await _db.Badges.AnyAsync(b => b.Name == badgeName))
                        return BadRequest(new { message = "A badge with that name already exists." });

                    ev.RewardBadge.Name = badgeName;
                    ev.RewardBadge.Description = req.BadgeDescription.Trim();
                    ev.RewardBadge.Rarity = Enum.Parse<BadgeRarity>(req.BadgeRarity);
                    ev.RewardBadge.IconUrl = req.BadgeGlyph;
                }
            }

            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("events/{id:int}/close")]
        public async Task<IActionResult> CloseEvent(int id)
        {
            var ev = await _db.Events.FindAsync(id);
            if (ev is null) return NotFound();

            if (ev.Status != EventStatus.Active)
                return BadRequest(new { message = "Only an active event can be closed early." });

            ev.EndsAt = DateTimeOffset.UtcNow;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("events/{id:int}")]
        public async Task<IActionResult> DeleteEvent(int id)
        {
            var ev = await _db.Events.FindAsync(id);
            if (ev is null) return NotFound();

            if (ev.Status != EventStatus.Upcoming)
                return BadRequest(new { message = "Only an upcoming event can be deleted." });

            _db.Events.Remove(ev);

            if (ev.RewardBadgeId is int badgeId)
            {
                var referenced =
                    await _db.Events.AnyAsync(e => e.RewardBadgeId == badgeId && e.Id != id)
                    || await _db.UserBadges.AnyAsync(ub => ub.BadgeId == badgeId);

                if (!referenced)
                {
                    var badge = await _db.Badges.FindAsync(badgeId);
                    if (badge is not null) _db.Badges.Remove(badge);
                }
            }

            await _db.SaveChangesAsync();
            return NoContent();
        }

        private async Task<string?> ValidateEventAsync(SaveEventRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Title)) return "A title is required.";
            if (string.IsNullOrWhiteSpace(req.Description)) return "A description is required.";
            if (req.EndsAt <= req.StartsAt) return "The event must end after it starts.";
            if (req.GoalCount < 1) return "The goal must be at least 1 achievement.";
            if (req.TargetExternalGameId is not null && req.TargetGroupKey is not null)
                return "Pick a single game or a franchise, not both.";
            if (req.TargetGroupKey is not null && !GameGroups.All.ContainsKey(req.TargetGroupKey))
                return "That franchise is not in the group map.";
            if (req.TargetExternalGameId is not null)
            {
                var known = await _db.Games.AnyAsync(g => g.ExternalGameId == req.TargetExternalGameId);
                if (!known) return "That game is not in the catalogue yet. Add it on the Curation tab first.";
            }
            if (string.IsNullOrWhiteSpace(req.BadgeName)) return "The reward badge needs a name.";
            if (string.IsNullOrWhiteSpace(req.BadgeDescription)) return "The reward badge needs a description.";
            if (!Enum.TryParse<BadgeRarity>(req.BadgeRarity, out _)) return "Unknown badge rarity.";
            return null;
        }
    }
}

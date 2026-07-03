using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Events;
using Squawk.Domain.Common;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Events;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EventsController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly EventService _eventService;

        public EventsController(SquawkDbContext db, EventService eventService)
        {
            _db = db;
            _eventService = eventService;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<List<EventDto>>> Get()
        {
            var userId = CurrentUserId;

            var events = await _db.Events
                .Include(e => e.RewardBadge)
                .ToListAsync();

            var participantCounts = await _db.UserEvents
               .GroupBy(ue => ue.EventId)
               .Select(g => new { EventId = g.Key, Count = g.Count() })
               .ToDictionaryAsync(g => g.EventId, g => g.Count);

            var mine = await _db.UserEvents
                .Where(ue => ue.UserId == userId)
                .ToDictionaryAsync(ue => ue.EventId);

            var unlocks = mine.Count > 0
                ? await _eventService.LoadUnlocksAsync(userId)
                : Array.Empty<UnlockedAchievement>();

            var targetAppIds = events
                .Where(e => e.TargetExternalGameId != null)
                .Select(e => e.TargetExternalGameId!)
                .Distinct()
                .ToList();

            var gameNames = await _db.Games
                .Where(g => targetAppIds.Contains(g.ExternalGameId))
                .ToDictionaryAsync(g => g.ExternalGameId, g => g.Name);

            var dtos = events
                .OrderBy(e => e.StartsAt)
                .Select(e =>
                {
                    mine.TryGetValue(e.Id, out var participation);

                    return new EventDto
                    {
                        Id = e.Id,
                        Title = e.Title,
                        Description = e.Description,
                        BannerUrl = e.BannerUrl,
                        StartsAt = e.StartsAt,
                        EndsAt = e.EndsAt,
                        Status = e.Status.ToString(),
                        GoalCount = e.GoalCount,
                        AppId = e.TargetExternalGameId is not null && int.TryParse(e.TargetExternalGameId, out var appId)
                            ? appId
                            : null,
                        GameName = e.TargetExternalGameId is null
                            ? null
                            : gameNames.GetValueOrDefault(e.TargetExternalGameId) ?? e.TargetExternalGameId,
                        GroupName = GroupNameOf(e.TargetGroupKey),
                        GroupKey = e.TargetGroupKey,
                        ParticipantCount = participantCounts.GetValueOrDefault(e.Id),
                        Joined = participation is not null,
                        JoinedAt = participation?.JoinedAt,
                        Progress = participation is null
                            ? 0
                            : EventService.CountInWindow(unlocks, e, participation.JoinedAt),
                        CompletedAt = participation?.CompletedAt,
                        Reward = e.RewardBadge is null
                            ? null
                            : new EventRewardDto
                            {
                                Name = e.RewardBadge.Name,
                                Description = e.RewardBadge.Description,
                                Rarity = e.RewardBadge.Rarity.ToString(),
                                Glyph = e.RewardBadge.IconUrl
                            }
                    };
                })
                .ToList();

            return Ok(dtos);
        }

        private static string? GroupNameOf(string? groupKey)
        {
            return groupKey is not null
                    ? GameGroups.All.TryGetValue(groupKey, out var group) ? group.DisplayName : groupKey
                    : null;
        }

        [HttpPost("{id:int}/join")]
        public async Task<IActionResult> Join(int id)
        {
            var userId = CurrentUserId;

            var ev = await _db.Events.FindAsync(id);
            if (ev is null) return NotFound();

            if (ev.Status == EventStatus.Upcoming)
                return BadRequest(new { message = "Participation opens when the event starts." });
            if (ev.Status == EventStatus.Ended)
                return BadRequest(new { message = "This event has ended." });

            var alreadyJoined = await _db.UserEvents.AnyAsync(ue => ue.UserId == userId && ue.EventId == id);
            if (alreadyJoined)
                return BadRequest(new { message = "You are already taking part in this event." });

            _db.UserEvents.Add(new UserEvent
            {
                UserId = userId,
                EventId = id,
                JoinedAt = DateTimeOffset.UtcNow
            });
            await _db.SaveChangesAsync();

            return NoContent();
        }
    }
}

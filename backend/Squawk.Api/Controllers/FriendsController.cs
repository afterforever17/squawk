using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Friends;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FriendsController : ControllerBase
    {
        private const int FeedSize = 30;

        private readonly SquawkDbContext _db;

        public FriendsController(SquawkDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<FriendsDto>> Get()
        {
            var userId = CurrentUserId;

            var friendships = await _db.Friendships
                .Where(f => f.RequesterId == userId || f.AddresseeId == userId)
                .Select(f => new { f.Id, f.Status, f.RequesterId, f.AddresseeId })
                .ToListAsync();

            var otherIds = friendships
                .Select(f => f.RequesterId == userId ? f.AddresseeId : f.RequesterId)
                .Distinct()
                .ToList();

            var users = await _db.Users
                .Where(u => otherIds.Contains(u.Id))
                .Select(u => new
                {
                    u.Id,
                    u.DisplayName,
                    AvatarUrl = _db.GamerProfiles
                        .Where(p => p.UserId == u.Id)
                        .Select(p => p.AvatarUrl)
                        .FirstOrDefault(),
                    Playstyle = _db.GamerProfiles
                        .Where(p => p.UserId == u.Id && p.QuestionnareCompleted)
                        .Select(p => p.FilterPresetName)
                        .FirstOrDefault()
                })
                .ToDictionaryAsync(u => u.Id);

            FriendRowDto Row(int friendshipId, int otherId)
            {
                users.TryGetValue(otherId, out var user);
                return new FriendRowDto
                {
                    FriendshipId = friendshipId,
                    UserId = otherId,
                    DisplayName = user?.DisplayName ?? "Unknown player",
                    AvatarUrl = user?.AvatarUrl,
                    Playstyle = user?.Playstyle
                };
            }

            return Ok(new FriendsDto
            {
                Friends = friendships
                    .Where(f => f.Status == FriendshipStatus.Accepted)
                    .Select(f => Row(f.Id, f.RequesterId == userId ? f.AddresseeId : f.RequesterId))
                    .OrderBy(r => r.DisplayName)
                    .ToList(),
                Incoming = friendships
                    .Where(f => f.Status == FriendshipStatus.Pending && f.AddresseeId == userId)
                    .Select(f => Row(f.Id, f.RequesterId))
                    .ToList(),
                Sent = friendships
                    .Where(f => f.Status == FriendshipStatus.Pending && f.RequesterId == userId)
                    .Select(f => Row(f.Id, f.AddresseeId))
                    .ToList()
            });
        }

        [HttpPost]
        public async Task<IActionResult> Send([FromBody] SendFriendRequest request)
        {
            var userId = CurrentUserId;

            if (request.UserId == userId)
                return BadRequest(new { message = "You cannot add yourself." });

            var targetExists = await _db.Users.AnyAsync(u => u.Id == request.UserId);
            if (!targetExists)
                return NotFound(new { message = "That player no longer exists." });

            var existing = await _db.Friendships.FirstOrDefaultAsync(f =>
                (f.RequesterId == userId && f.AddresseeId == request.UserId) ||
                (f.RequesterId == request.UserId && f.AddresseeId == userId));

            if (existing is not null)
            {
                if (existing.Status == FriendshipStatus.Accepted)
                    return BadRequest(new { message = "You are already friends." });

                if (existing.RequesterId == userId)
                    return BadRequest(new { message = "Request already sent." });

                existing.Status = FriendshipStatus.Accepted;
                existing.RespondedAt = DateTimeOffset.UtcNow;
                await _db.SaveChangesAsync();
                return NoContent();
            }

            _db.Friendships.Add(new Friendship
            {
                RequesterId = userId,
                AddresseeId = request.UserId,
                Status = FriendshipStatus.Pending,
                CreatedAt = DateTimeOffset.UtcNow
            });
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{friendshipId:int}/accept")]
        public async Task<IActionResult> Accept(int friendshipId)
        {
            var userId = CurrentUserId;

            var friendship = await _db.Friendships.FirstOrDefaultAsync(f => f.Id == friendshipId);
            if (friendship is null || friendship.AddresseeId != userId)
                return NotFound(new { message = "Request not found." });

            if (friendship.Status != FriendshipStatus.Pending)
                return BadRequest(new { message = "This request is no longer pending." });

            friendship.Status = FriendshipStatus.Accepted;
            friendship.RespondedAt = DateTimeOffset.UtcNow;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{friendshipId:int}")]
        public async Task<IActionResult> Remove(int friendshipId)
        {
            var userId = CurrentUserId;

            var friendship = await _db.Friendships.FirstOrDefaultAsync(f => f.Id == friendshipId);
            if (friendship is null || (friendship.RequesterId != userId && friendship.AddresseeId != userId))
                return NotFound(new { message = "Request not found." });

            _db.Friendships.Remove(friendship);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("activity")]
        public async Task<ActionResult<List<ActivityEntryDto>>> Activity()
        {
            var userId = CurrentUserId;

            var friendIds = _db.Friendships
               .Where(f => f.Status == FriendshipStatus.Accepted
                   && (f.RequesterId == userId || f.AddresseeId == userId))
               .Select(f => f.RequesterId == userId ? f.AddresseeId : f.RequesterId);

            var rows = await _db.ActivityFeedEntries
                .Where(e => friendIds.Contains(e.UserId))
                .OrderByDescending(e => e.Id)
                .Take(FeedSize)
                .Select(e => new { e.Id, UserName = e.User.DisplayName, e.Type, e.Title, e.CreatedAt })
                .ToListAsync();

            return Ok(rows.Select(r => new ActivityEntryDto
            {
                Id = r.Id,
                UserName = r.UserName,
                Type = r.Type.ToString(),
                Title = r.Title,
                CreatedAt = r.CreatedAt
            }).ToList());
        }
    }
}

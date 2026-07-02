using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Auth;
using Squawk.Domain.Entities;
using Squawk.Domain.Enums;
using Squawk.Infrastructure.Auth;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly SquawkDbContext _db;
        private readonly IPasswordHasher<User> _hasher;
        private readonly IJwtTokenService _tokens;

        public AuthController(SquawkDbContext db, IPasswordHasher<User> hasher, IJwtTokenService tokens)
        {
            _db = db;
            _hasher = hasher;
            _tokens = tokens;
        }

        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(RegisterRequestDto req)
        {
            var email = req.Email.Trim().ToLowerInvariant();

            if (await _db.Users.AnyAsync(u => u.Email == email))
                return Conflict(new { message = "An account with that email already exists." });

            var user = new User
            {
                Email = email,
                DisplayName = req.DisplayName.Trim(),
                Role = UserRole.User,
                CreatedAt = DateTime.UtcNow,
                Profile = new GamerProfile
                {
                    QuestionnareCompleted = false,
                    UpdatedAt = DateTime.UtcNow
                }
            };
            user.PasswordHash = _hasher.HashPassword(user, req.Password);

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            var result = _tokens.CreateToken(user);
            return Ok(new AuthResponseDto
            {
                Token = result.Token,
                ExpiresAt = result.ExpiresAt,
                UserId = user.Id,
                Email = user.Email,
                DisplayName = user.DisplayName,
                Role = user.Role.ToString()
            });
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginRequestDto req)
        {
            var email = req.Email.Trim().ToLowerInvariant();
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);

            if (user is null)
                return Unauthorized(new { message = "Invalid email or password." });

            var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password);
            if (result == PasswordVerificationResult.Failed)
                return Unauthorized(new { message = "Invalid email or password." });

            var token = _tokens.CreateToken(user);
            return Ok(new AuthResponseDto
            {
                Token = token.Token,
                ExpiresAt = token.ExpiresAt,
                UserId = user.Id,
                Email = user.Email,
                DisplayName = user.DisplayName,
                Role = user.Role.ToString()
            });
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<ActionResult<UserResponseDto>> Me()
        {
            var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var user = await _db.Users.FindAsync(id);
            if (user is null) return Unauthorized();

            var avatarUrl = await _db.GamerProfiles
                .Where(p => p.UserId == id)
                .Select(p => p.AvatarUrl)
                .FirstOrDefaultAsync();

            return Ok(new UserResponseDto
            {
                UserId = user.Id,
                Email = user.Email,
                DisplayName = user.DisplayName,
                Role = user.Role.ToString(),
                AvatarUrl = avatarUrl
            });
        }
    }
}

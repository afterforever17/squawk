using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Squawk.Api.Dtos.Personalization;
using Squawk.Infrastructure.Persistence;
using System.Security.Claims;
using System.Text.Json;

namespace Squawk.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PersonalizationController : ControllerBase
    {
        private readonly SquawkDbContext _db;

        public PersonalizationController(SquawkDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<ActionResult<PersonalizationDto>> Get()
        {
            var userId = CurrentUserId;

            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);

            return Ok(new PersonalizationDto
            {
                QuestionnaireCompleted = profile.QuestionnareCompleted,
                FilterPresetName = profile.FilterPresetName,
                IgnoredTags = PersonalizationFilter.ParseIgnored(profile.IgnoredTagsJson)
            });
        }

        [HttpPut]
        public async Task<ActionResult<PersonalizationDto>> Update(UpdatePersonalizationRequest req)
        {
            var userId = CurrentUserId;

            var profile = await _db.GamerProfiles.FirstAsync(p => p.UserId == userId);

            profile.QuestionnareCompleted = true;
            profile.FilterPresetName = req.FilterPresetName;
            profile.IgnoredTagsJson = JsonSerializer.Serialize(req.IgnoredTags);
            profile.UpdatedAt = DateTimeOffset.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(new PersonalizationDto
            {
                QuestionnaireCompleted = profile.QuestionnareCompleted,
                FilterPresetName = profile.FilterPresetName,
                IgnoredTags = req.IgnoredTags
            });
        }
    }
}

using System.ComponentModel.DataAnnotations;

namespace Squawk.Api.Dtos.Steam
{
    public class CompleteSteamLinkRequestDto
    {
        [Required]
        public string ReturnUrl { get; set; } = null!;
    }
}

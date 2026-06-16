using System.ComponentModel.DataAnnotations;

namespace Squawk.Api.Dtos.Auth;

public class RegisterRequestDto
{
    [Required, EmailAddress, MaxLength(256)]
    public string Email { get; set; } = null!;

    [Required, MaxLength(64)]
    public string DisplayName { get; set; } = null!;

    [Required, MinLength(8), MaxLength(128)]
    public string Password { get; set; } = null!;
}
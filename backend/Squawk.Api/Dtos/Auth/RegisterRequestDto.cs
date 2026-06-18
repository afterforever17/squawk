using System.ComponentModel.DataAnnotations;

namespace Squawk.Api.Dtos.Auth;

public class RegisterRequestDto
{
    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    [MaxLength(256)]
    public string Email { get; set; } = null!;

    [Required(ErrorMessage = "Display name is required.")]
    [MaxLength(64, ErrorMessage = "Display name must be 64 characters or fewer.")]
    public string DisplayName { get; set; } = null!;

    [Required(ErrorMessage = "Password is required.")]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters long.")]
    [MaxLength(128, ErrorMessage = "Password must be 128 characters or fewer.")]
    public string Password { get; set; } = null!;
}
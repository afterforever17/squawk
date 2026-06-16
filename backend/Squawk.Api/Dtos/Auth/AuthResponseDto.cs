namespace Squawk.Api.Dtos.Auth;

public class AuthResponseDto
{
    public string Token { get; set; } = null!;
    public DateTimeOffset ExpiresAt { get; set; }
    public int UserId { get; set; }
    public string Email { get; set; } = null!;
    public string DisplayName { get; set; } = null!;
    public string Role { get; set; } = null!;
}
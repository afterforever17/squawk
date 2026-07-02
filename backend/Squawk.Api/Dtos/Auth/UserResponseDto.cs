namespace Squawk.Api.Dtos.Auth;

public class UserResponseDto
{
    public int UserId { get; set; }
    public string Email { get; set; } = null!;
    public string DisplayName { get; set; } = null!;
    public string Role { get; set; } = null!;
    public string? AvatarUrl { get; set; }
}
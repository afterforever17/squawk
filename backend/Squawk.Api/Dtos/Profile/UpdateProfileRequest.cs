namespace Squawk.Api.Dtos.Profile
{
    public class UpdateProfileRequest
    {
        public string DisplayName { get; set; } = null!;
        public string? Bio { get; set; }
        public string AvatarSource { get; set; } = null!;
        public string? AvatarUrl { get; set; }
    }
}

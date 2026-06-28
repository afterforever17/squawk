namespace Squawk.Api.Dtos.Steam
{
    public class SteamOwnedGameDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public int PlaytimeMinutes { get; set; }
        public bool HasStats { get; set; }
        public string? IconHash { get; set; }
    }
}

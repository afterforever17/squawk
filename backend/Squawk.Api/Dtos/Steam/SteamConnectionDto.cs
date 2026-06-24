namespace Squawk.Api.Dtos.Steam
{
    public class SteamConnectionDto
    {
        public bool Connected { get; set; }
        public string? ExternalId { get; set; }
        public string? ExternalUsername { get; set; }
        public DateTimeOffset? LinkedAt { get; set; }
        public DateTimeOffset? LastImportedAt { get; set; }
    }
}

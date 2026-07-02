namespace Squawk.Api.Dtos.Search
{
    public class SearchPlayerDto
    {
        public int UserId { get; set; }
        public string DisplayName { get; set; } = null!;
        public string? Playstyle { get; set; }
    }
}

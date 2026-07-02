namespace Squawk.Api.Dtos.Search
{
    public class SearchResultsDto
    {
        public List<SearchGameDto> Games { get; set; } = new();
        public List<SearchAchievementDto> Achievements { get; set; } = new();
        public List<SearchPlayerDto> Players { get; set; } = new();
        public List<SearchBadgeDto> Badges { get; set; } = new();
    }
}

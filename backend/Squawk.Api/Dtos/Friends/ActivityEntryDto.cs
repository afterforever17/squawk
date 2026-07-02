namespace Squawk.Api.Dtos.Friends
{
    public class ActivityEntryDto
    {
        public int Id { get; set; }
        public string UserName { get; set; } = null!;
        public string Type { get; set; } = null!;
        public string Title { get; set; } = null!;
        public DateTimeOffset CreatedAt { get; set; }
    }
}

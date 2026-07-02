namespace Squawk.Api.Dtos.Friends
{
    public class FriendRowDto
    {
        public int FriendshipId { get; set; }
        public int UserId { get; set; }
        public string DisplayName { get; set; } = null!;
        public string? AvatarUrl { get; set; }
        public string? Playstyle { get; set; }
    }
}

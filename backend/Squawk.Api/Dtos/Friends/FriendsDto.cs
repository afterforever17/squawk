namespace Squawk.Api.Dtos.Friends
{
    public class FriendsDto
    {
        public List<FriendRowDto> Friends { get; set; } = new();
        public List<FriendRowDto> Incoming { get; set; } = new();
        public List<FriendRowDto> Sent { get; set; } = new();
    }
}

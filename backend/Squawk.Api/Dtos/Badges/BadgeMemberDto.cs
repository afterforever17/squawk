namespace Squawk.Api.Dtos.Badges
{
    public class BadgeMemberDto
    {
        public int AppId { get; set; }
        public string Name { get; set; } = null!;
        public bool Owned { get; set; }
        public int Unlocked { get; set; }
        public int Total { get; set; }
    }
}

using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class Friendship : BaseEntity
    {
        public int RequesterId { get; set; }
        public User Requester { get; set; } = null!;
        public int AddresseeId { get; set; }
        public User Addressee { get; set; } = null!;

        public FriendshipStatus Status { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public DateTimeOffset? RespondedAt { get; set; }
    }
}

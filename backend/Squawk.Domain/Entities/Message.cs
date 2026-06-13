using Squawk.Domain.Common;

namespace Squawk.Domain.Entities
{
    public class Message : BaseEntity
    {
        public int SenderId { get; set; }
        public User Sender { get; set; } = null!;
        public int RecipientId { get; set; }
        public User Recipient { get; set; } = null!;

        public string Body { get; set; } = null!;
        public DateTimeOffset SentAt { get; set; }
        public DateTimeOffset? ReadAt { get; set; }
    }
}

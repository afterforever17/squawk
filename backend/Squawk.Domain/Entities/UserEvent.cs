using Squawk.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Domain.Entities
{
    public class UserEvent : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public int EventId { get; set; }
        public Event Event { get; set; } = null!;
        public DateTimeOffset JoinedAt { get; set; }
        public DateTimeOffset? CompletedAt { get; set; }
    }
}

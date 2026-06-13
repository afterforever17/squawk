using System;
using System.Collections.Generic;
using System.ComponentModel;
using Squawk.Domain.Common;
using Squawk.Domain.Enums;

namespace Squawk.Domain.Entities
{
    public class User : BaseEntity
    {
        public string Email { get; set; } = null!;
        public string DisplayName { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
        public UserRole Role { get; set; }
        public DateTimeOffset CreatedAt { get; set; }

        public GamerProfile? Profile {  get; set; }

        public ICollection<ExternalAccountLink> ExternalAccounts { get; set; } = new List<ExternalAccountLink>();
        public ICollection<UserAchievement> Achievements { get; set; } = new List<UserAchievement>();
        public ICollection<UserBadge> Badges { get; set; } = new List<UserBadge>();
        public ICollection<UserExtensionSetting> ExtensionSettings { get; set; } = new List<UserExtensionSetting>();
        public ICollection<ActivityFeedEntry> Activity { get; set; } = new List<ActivityFeedEntry>();
        public ICollection<Notification> Notifications { get; set; } = new List<Notification>();

        public ICollection<Friendship> SentFriendRequests { get; set; } = new List<Friendship>();
        public ICollection<Friendship> ReceivedFriendRequests { get; set; } = new List<Friendship>();
        public ICollection<Message> SentMessages { get; set; } = new List<Message>();
        public ICollection<Message> ReceivedMessages { get; set; } = new List<Message>();

    }
}

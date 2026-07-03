using Microsoft.EntityFrameworkCore;
using Squawk.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Persistence
{
    public class SquawkDbContext : DbContext
    {
        public SquawkDbContext(DbContextOptions<SquawkDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<GamerProfile> GamerProfiles => Set<GamerProfile>();
        public DbSet<ExternalAccountLink> ExternalAccountLinks => Set<ExternalAccountLink>();
        public DbSet<Game> Games => Set<Game>();
        public DbSet<Achievement> Achievements => Set<Achievement>();
        public DbSet<AchievementTag> AchievementTags => Set<AchievementTag>();
        public DbSet<UserAchievement> UserAchievements => Set<UserAchievement>();
        public DbSet<Badge> Badges => Set<Badge>();
        public DbSet<UserBadge> UserBadges => Set<UserBadge>();
        public DbSet<UserEvent> UserEvents => Set<UserEvent>();
        public DbSet<Event> Events => Set<Event>();
        public DbSet<Friendship> Friendships => Set<Friendship>();
        public DbSet<Message> Messages => Set<Message>();
        public DbSet<ActivityFeedEntry> ActivityFeedEntries => Set<ActivityFeedEntry>();
        public DbSet<TechTree> TechTrees => Set<TechTree>();
        public DbSet<TechTreeNode> TechTreeNodes => Set<TechTreeNode>();
        public DbSet<InstalledExtension> InstalledExtensions => Set<InstalledExtension>();
        public DbSet<UserExtensionSetting> UserExtensionSettings => Set<UserExtensionSetting>();
        public DbSet<ImportedGame> ImportedGames => Set<ImportedGame>();
        public DbSet<ImportedAchievement> ImportedAchievements => Set<ImportedAchievement>();
        public DbSet<Notification> Notifications => Set<Notification>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(SquawkDbContext).Assembly);
        }
    } 
}

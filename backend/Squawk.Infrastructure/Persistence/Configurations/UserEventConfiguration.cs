using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Squawk.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure.Persistence.Configurations
{
    public class UserEventConfiguration
    {
        public void Configure(EntityTypeBuilder<UserEvent> b)
        {
            b.HasIndex(x => new { x.UserId, x.EventId }).IsUnique();

            b.HasOne(x => x.User).WithMany()
             .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
            b.HasOne(x => x.Event).WithMany(e => e.Participants)
             .HasForeignKey(x => x.EventId).OnDelete(DeleteBehavior.Cascade);
        }
    }
}

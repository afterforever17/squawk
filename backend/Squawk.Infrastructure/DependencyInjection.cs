using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Squawk.Infrastructure.Persistence;
using System;
using System.Collections.Generic;
using System.Text;

namespace Squawk.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
        {
            services.AddDbContext<SquawkDbContext>(options =>
                options.UseSqlite(config.GetConnectionString("Default")));
            return services;
        }
    }
}

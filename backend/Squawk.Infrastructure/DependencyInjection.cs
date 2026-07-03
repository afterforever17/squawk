using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Squawk.Domain.Entities;
using Squawk.Infrastructure.Auth;
using Squawk.Infrastructure.Badges;
using Squawk.Infrastructure.Events;
using Squawk.Infrastructure.Import;
using Squawk.Infrastructure.Persistence;
using Squawk.Infrastructure.Steam;

namespace Squawk.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
        {
            services.AddDbContext<SquawkDbContext>(options =>
                options.UseSqlite(config.GetConnectionString("Default")));

            var jwtSettings = config.GetSection("Jwt").Get<JwtSettings>();
            if (jwtSettings is null)
                throw new InvalidOperationException(
                    "Missing Jwt configurator. Did you set Jwt:Key in user-secrets?");

            services.AddSingleton(jwtSettings);
            services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
            services.AddSingleton<IJwtTokenService, JwtTokenService>();

            var steamSettings = config.GetSection("Steam").Get<SteamSettings>() ?? new SteamSettings();
            services.AddSingleton(steamSettings);
            services.AddHttpClient<ISteamOpenIdService, SteamOpenIdService>();
            services.AddHttpClient<ISteamWebApiClient, SteamWebApiClient>();

            services.AddScoped<IGameLibraryProvider, SteamGameLibraryProvider>();
            services.AddScoped<IGameLibraryProvider, XboxGameLibraryProvider>();
            services.AddScoped<LibraryImportService>();
            services.AddScoped<BadgeService>();
            services.AddScoped<EventService>();

            return services;
        }
    }
}

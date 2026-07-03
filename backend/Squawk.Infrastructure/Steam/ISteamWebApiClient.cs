namespace Squawk.Infrastructure.Steam
{
    public interface ISteamWebApiClient
    {
        Task<string?> GetPersonaNameAsync(string steamId, CancellationToken ct = default);
        Task<string?> GetAvatarUrlAsync(string steamId, CancellationToken ct = default);
        Task<IReadOnlyList<SteamOwnedGame>> GetOwnedGamesAsync(string steamId, CancellationToken ct = default);
        Task<SteamGameSchema> GetSchemaForGameAsync(int appId, CancellationToken ct = default);
        Task<string?> GetStoreNameAsync(int appId, CancellationToken ct = default);
        Task<IReadOnlyList<SteamPlayerAchievement>> GetPlayerAchievementsAsync(string steamId, int appId, CancellationToken ct = default);
        Task<IReadOnlyList<SteamGlobalAchievementPercent>> GetGlobalAchievementPercentagesForGameAsync(int appId, CancellationToken ct = default);
    }
}

namespace Squawk.Infrastructure.Steam
{
    public interface ISteamWebApiClient
    {
        Task<string?> GetPersonaNameAsync(string steamId, CancellationToken ct = default);
        Task<IReadOnlyList<SteamOwnedGame>> GetOwnedGamesAsync(string steamId, CancellationToken ct = default);
    }
}

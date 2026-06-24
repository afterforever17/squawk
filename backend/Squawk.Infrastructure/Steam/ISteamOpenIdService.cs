namespace Squawk.Infrastructure.Steam
{
    public interface ISteamOpenIdService
    {
        string BuildLoginUrl(string returnUrl, string realm);
        Task<string?> VerifyAndGetSteamIdAsync(string returnUrl, CancellationToken ct = default);
    }
}

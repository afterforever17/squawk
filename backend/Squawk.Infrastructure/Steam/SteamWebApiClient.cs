using System.Text.Json;

namespace Squawk.Infrastructure.Steam
{
    internal class SteamWebApiClient : ISteamWebApiClient
    {
        private readonly HttpClient _http;
        private readonly SteamSettings _settings;

        public SteamWebApiClient(HttpClient http, SteamSettings settings)
        {
            _http = http;
            _settings = settings;
        }

        public async Task<string?> GetPersonaNameAsync(string steamId, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(_settings.ApiKey)) return null;

            try
            {
                var url = $"https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key={_settings.ApiKey}&steamids={steamId}";

                using var response = await _http.GetAsync(url, ct);
                if (!response.IsSuccessStatusCode) return null;

                await using var stream = await response.Content.ReadAsStreamAsync(ct);
                using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

                var players = doc.RootElement.GetProperty("response").GetProperty("players");
                if (players.GetArrayLength() == 0) return null;

                return players[0].TryGetProperty("personaname", out var name) ? name.GetString() : null;
            }
            catch
            {
                return null;
            }
        }
    }
}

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
                var url = $"https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/" +
                    $"?key={_settings.ApiKey}&steamids={steamId}";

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

        public async Task<IReadOnlyList<SteamOwnedGame>> GetOwnedGamesAsync(string steamId, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(_settings.ApiKey))
                throw new InvalidOperationException("Steam API key is not configured.");

            var url = $"https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/" +
                $"?key={_settings.ApiKey}&steamid={steamId}" +
                $"&include_appinfo=true&include_played_free_games=true&format=json";

            using var response = await _http.GetAsync(url, ct);
            response.EnsureSuccessStatusCode();

            await using var stream = await response.Content.ReadAsStreamAsync(ct);
            using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

            var root = doc.RootElement.GetProperty("response");
            if(!root.TryGetProperty("games", out var games))
                return Array.Empty<SteamOwnedGame>();

            var result = new List<SteamOwnedGame>();
            foreach(var game in games.EnumerateArray())
            {
                result.Add(new SteamOwnedGame
                {
                    AppId = game.GetProperty("appid").GetInt32(),
                    Name = game.TryGetProperty("name", out var name) ? name.GetString() ?? string.Empty : string.Empty,
                    PlaytimeMinutes = game.TryGetProperty("playtime_forever", out var pt) ? pt.GetInt32() : 0,
                    HasStats = game.TryGetProperty("has_community_visible_stats", out var hs) && hs.GetBoolean()
                });
            }

            return result;
        }
    }
}

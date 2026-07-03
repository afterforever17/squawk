using System.Globalization;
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

        public async Task<string?> GetAvatarUrlAsync(string steamId, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace (_settings.ApiKey)) return null;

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

                return players[0].TryGetProperty("avatarfull", out var avatar) ? avatar.GetString() : null;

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
                    HasStats = game.TryGetProperty("has_community_visible_stats", out var hs) && hs.GetBoolean(),
                    IconHash = game.TryGetProperty("img_icon_url", out var icon) ? icon.GetString() : null
                });
            }

            return result;
        }

        public async Task<SteamGameSchema> GetSchemaForGameAsync(int appId, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(_settings.ApiKey))
                throw new InvalidOperationException("Steam API key is not configured.");

            var url = $"https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/" +
                $"?key={_settings.ApiKey}&appid={appId}&l=english";

            using var response = await _http.GetAsync(url, ct);
            response.EnsureSuccessStatusCode();

            await using var stream = await response.Content.ReadAsStreamAsync(ct);
            using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

            var schema = new SteamGameSchema();

            if (!doc.RootElement.TryGetProperty("game", out var game))
                return schema;

            schema.GameName = game.TryGetProperty("gameName", out var gn) ? gn.GetString() ?? string.Empty : string.Empty;

            if (!game.TryGetProperty("availableGameStats", out var stats) || !stats.TryGetProperty("achievements", out var achievements))
                return schema;

            var list = new List<SteamSchemaAchievement>();
            foreach (var a in achievements.EnumerateArray())
            {
                list.Add(new SteamSchemaAchievement
                {
                    ApiName = a.GetProperty("name").GetString() ?? string.Empty,
                    DisplayName = a.TryGetProperty("displayName", out var dn) ? dn.GetString() ?? string.Empty : string.Empty,
                    Description = a.TryGetProperty("description", out var de) ? de.GetString() : null,
                    IconUrl = a.TryGetProperty("icon", out var ic) ? ic.GetString() : null,
                    IconGrayUrl = a.TryGetProperty("icongray", out var icg) ? icg.GetString() : null,
                    IsHidden = a.TryGetProperty("hidden", out var hd) && hd.ValueKind == JsonValueKind.Number && hd.GetInt32() == 1
                });
            }

            schema.Achievements = list;
            return schema;
        }

        public async Task<string?> GetStoreNameAsync(int appId, CancellationToken ct = default)
        {
            var url = $"https://store.steampowered.com/api/appdetails?appids={appId}&filters=basic&l=english";

            using var response = await _http.GetAsync(url, ct);
            if (!response.IsSuccessStatusCode) return null;

            await using var stream = await response.Content.ReadAsStreamAsync(ct);
            using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

            if (!doc.RootElement.TryGetProperty(appId.ToString(), out var entry)) return null;
            if (!entry.TryGetProperty("success", out var success) || !success.GetBoolean()) return null;
            if (!entry.TryGetProperty("data", out var data)) return null;
            if (!data.TryGetProperty("name", out var name)) return null;

            var text = name.GetString();
            return string.IsNullOrWhiteSpace(text) ? null : text;
        }

        public async Task<IReadOnlyList<SteamPlayerAchievement>> GetPlayerAchievementsAsync(string steamId, int appId, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(_settings.ApiKey))
                throw new InvalidOperationException("Steam API key is not configured.");

            try
            {
                var url = $"https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/" +
                    $"?key={_settings.ApiKey}&steamid={steamId}&appid={appId}";

                using var response = await _http.GetAsync(url, ct);
                if (!response.IsSuccessStatusCode)
                    return [];

                await using var stream = await response.Content.ReadAsStreamAsync(ct);
                using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

                if (!doc.RootElement.TryGetProperty("playerstats", out var playerStats))
                    return [];

                var success = playerStats.TryGetProperty("success", out var s) && s.GetBoolean();
                if (!success || !playerStats.TryGetProperty("achievements", out var achievements))
                    return [];

                var list = new List<SteamPlayerAchievement>();
                foreach (var a in achievements.EnumerateArray())
                {
                    var achieved = a.TryGetProperty("achieved", out var ac)
                        && ac.ValueKind == JsonValueKind.Number && ac.GetInt32() == 1;

                    DateTimeOffset? unlockedAt = null;
                    if (achieved && a.TryGetProperty("unlocktime", out var ut) && ut.ValueKind == JsonValueKind.Number)
                    {
                        var unix = ut.GetInt64();
                        if (unix > 0) unlockedAt = DateTimeOffset.FromUnixTimeSeconds(unix);
                    }

                    list.Add(new SteamPlayerAchievement
                    {
                        ApiName = a.GetProperty("apiname").GetString() ?? string.Empty,
                        Achieved = achieved,
                        UnlockedAt = unlockedAt
                    });
                }

                return list;
            }
            catch
            {
                return [];
            }
        }

        public async Task<IReadOnlyList<SteamGlobalAchievementPercent>> GetGlobalAchievementPercentagesForGameAsync(int appId, CancellationToken ct = default)
        {
            try
            {
                var url = $"https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/" +
                      $"?gameid={appId}&format=json";

                using var response = await _http.GetAsync(url, ct);
                if (!response.IsSuccessStatusCode)
                    return [];

                await using var stream = await response.Content.ReadAsStreamAsync(ct);
                using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: ct);

                if (!doc.RootElement.TryGetProperty("achievementpercentages", out var wrapper) ||
                !wrapper.TryGetProperty("achievements", out var achievements))
                    return [];

                var list = new List<SteamGlobalAchievementPercent>();
                foreach (var a in achievements.EnumerateArray())
                {
                    var name = a.TryGetProperty("name", out var n) ? n.GetString() : null;
                    if (string.IsNullOrEmpty(name)) continue;

                    double percent = 0;
                    if (a.TryGetProperty("percent", out var p))
                    {
                        if (p.ValueKind == JsonValueKind.Number)
                            percent = p.GetDouble();
                        else if (p.ValueKind == JsonValueKind.String &&
                                 double.TryParse(p.GetString(), NumberStyles.Any, CultureInfo.InvariantCulture, out var parsed))
                            percent = parsed;
                    }
                    list.Add(new SteamGlobalAchievementPercent { ApiName = name, Percent = percent });
                }

                return list;
            }
            catch
            {
                return [];
            }
        }
    }
}

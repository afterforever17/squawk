using System.Text.RegularExpressions;
using System.Web;

namespace Squawk.Infrastructure.Steam
{
    public class SteamOpenIdService : ISteamOpenIdService
    {
        private const string SteamLoginEndpoint = "https://steamcommunity.com/openid/login";

        private readonly HttpClient _http;

        public SteamOpenIdService(HttpClient http)
        {
            _http = http;
        }

        public string BuildLoginUrl(string returnUrl, string realm)
        {
            var query = HttpUtility.ParseQueryString(string.Empty);
            query["openid.ns"] = "http://specs.openid.net/auth/2.0";
            query["openid.mode"] = "checkid_setup";
            query["openid.return_to"] = returnUrl;
            query["openid.realm"] = realm;
            query["openid.identity"] = "http://specs.openid.net/auth/2.0/identifier_select";
            query["openid.claimed_id"] = "http://specs.openid.net/auth/2.0/identifier_select";

            return $"{SteamLoginEndpoint}?{query}";
        }

        public async Task<string?> VerifyAndGetSteamIdAsync(string returnUrl, CancellationToken ct = default)
        {
            var returned = HttpUtility.ParseQueryString(new Uri(returnUrl).Query);

            var verify = HttpUtility.ParseQueryString(string.Empty);
            foreach (var key in returned.AllKeys)
            {
                if (key is null || !key.StartsWith("openid.")) continue;
                verify[key] = returned[key];
            }
            verify["openid.mode"] = "check_authentication";

            var form = new FormUrlEncodedContent(
                verify.AllKeys
                    .Where(k => k is not null)
                    .Select(k => new KeyValuePair<string, string>(k!, verify[k] ?? string.Empty)));

            using var response = await _http.PostAsync(SteamLoginEndpoint, form, ct);
            var body = await response.Content.ReadAsStringAsync(ct);

            if (!Regex.IsMatch(body, @"is_valid\s*:\s*true", RegexOptions.IgnoreCase))
                return null;

            var claimedId = returned["openid.claimed_id"];
            if (string.IsNullOrEmpty(claimedId)) return null;

            var match = Regex.Match(claimedId, @"openid/id/(\d+)");
            return match.Success ? match.Groups[1].Value : null;
        }
    }
}

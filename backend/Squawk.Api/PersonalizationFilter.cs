using System.Text.Json;

namespace Squawk.Api
{
    public static class PersonalizationFilter
    {
        public static List<string> ParseIgnored(string? ignoredTagsJson)
        {
            if (string.IsNullOrWhiteSpace(ignoredTagsJson))
                return new List<string>();

            return JsonSerializer.Deserialize<List<string>>(ignoredTagsJson) ?? new List<string>();
        }

        public static bool isCounted(IEnumerable<string> tags, ICollection<string> ignoredTags)
        {
            return !tags.Any(ignoredTags.Contains);
        }
    }
}

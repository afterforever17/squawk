namespace Squawk.Api.Dtos.Personalization
{
    public class UpdatePersonalizationRequest
    {
        public string? FilterPresetName { get; set; }
        public List<string> IgnoredTags { get; set; } = new();
    }
}

namespace Squawk.Api.Dtos.Personalization
{
    public class PersonalizationDto
    {
        public bool QuestionnaireCompleted { get; set; }
        public string? FilterPresetName { get; set; }
        public List<string> IgnoredTags { get; set; } = new();
    }
}

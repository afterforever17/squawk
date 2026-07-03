namespace Squawk.Api.Dtos.Admin
{
    public class ToggleTagRequest
    {
        public string Label { get; set; } = null!;
        public bool Enabled { get; set; }
    }
}

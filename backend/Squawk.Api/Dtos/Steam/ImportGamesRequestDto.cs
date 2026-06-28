using System.ComponentModel.DataAnnotations;

namespace Squawk.Api.Dtos.Steam
{
    public class ImportGamesRequestDto
    {
        [MinLength(1)]
        public List<int> AppIds { get; set; } = new();
    }
}

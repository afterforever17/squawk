namespace Squawk.Api.Dtos.Steam
{
    public class ImportSummaryDto
    {
        public int GamesImported { get; set; }
        public int AchievementsTotal { get; set; }
        public int AchievementsUnlocked { get; set; }
        public int GamesSkipped { get; set; }
        public int BadgesEarned { get; set; }
    }
}

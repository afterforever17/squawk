namespace Squawk.Infrastructure.Auth
{
    public class TokenResult
    {
        public string Token { get; set; } = null!;
        public DateTimeOffset ExpiresAt { get; set; }
    }
}

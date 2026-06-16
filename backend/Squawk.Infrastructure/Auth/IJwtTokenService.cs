using Squawk.Domain.Entities;

namespace Squawk.Infrastructure.Auth
{
    public interface IJwtTokenService
    {
        TokenResult CreateToken(User user);
    }
}

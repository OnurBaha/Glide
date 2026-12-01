namespace Core.Security;

public interface ITokenHelper
{
    AccessToken CreateToken(TokenUserInfo user);
    string? GetUserIdFromToken(string token);
}

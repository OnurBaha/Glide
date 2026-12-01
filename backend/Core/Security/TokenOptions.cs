namespace Core.Security;

public class TokenOptions
{
    public string Audience { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public int AccessTokenExpiration { get; set; } = 480;
    public string SecurityKey { get; set; } = string.Empty;
}

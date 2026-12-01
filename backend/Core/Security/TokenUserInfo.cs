namespace Core.Security;

public sealed record TokenUserInfo(Guid Id, string Email, string FullName, string Role);

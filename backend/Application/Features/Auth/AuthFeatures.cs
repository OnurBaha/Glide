using System.Security.Claims;
using Application.Services.Repositories;
using Core.Application.Rules;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Core.Security;
using Core.Security.Hashing;
using Domain.Entities;
using Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Auth;

public sealed record AuthUserDto(
    Guid Id,
    string Name,
    string FirstName,
    string LastName,
    string Email,
    string Role,
    string Title,
    string Avatar,
    bool Status);

public sealed record AuthResponseDto(
    string Token,
    DateTime Expiration,
    string Role,
    AuthUserDto User);

public static class RoleMapper
{
    public static string ToUiRole(UserRole role) => role switch
    {
        UserRole.Admin => "Admin",
        UserRole.ProjectManager => "Project Manager",
        UserRole.Member => "Member",
        UserRole.Guest => "Guest",
        _ => "Member"
    };

    public static UserRole FromUiRole(string? role) => (role ?? string.Empty).Trim().ToLowerInvariant() switch
    {
        "admin" => UserRole.Admin,
        "manager" or "project manager" or "projectmanager" => UserRole.ProjectManager,
        "guest" => UserRole.Guest,
        _ => UserRole.Member
    };

    public static AuthUserDto ToDto(User u) => new(
        u.Id,
        u.FullName,
        u.FirstName,
        u.LastName,
        u.Email,
        ToUiRole(u.Role),
        u.Title ?? string.Empty,
        u.AvatarUrl ?? string.Empty,
        u.Status);
}

public class AuthBusinessRules(IUserRepository userRepository) : BaseBusinessRules
{
    public async Task EmailMustNotExistAsync(string email, CancellationToken ct)
    {
        var exists = await userRepository.AnyAsync(u => u.Email.ToLower() == email.ToLower(), cancellationToken: ct);
        if (exists)
            throw new BusinessException("Bu e-posta adresi zaten kayıtlı.");
    }

    public User EnsureUserValidForLogin(User? user, string password)
    {
        if (user is null)
            throw new BusinessException("E-posta adresi veya şifre hatalı.");
        if (!user.Status)
            throw new BusinessException("Bu hesap pasif durumdadır.");
        if (!HashingHelper.VerifyPasswordHash(password, user.PasswordHash, user.PasswordSalt))
            throw new BusinessException("E-posta adresi veya şifre hatalı.");
        return user;
    }
}

public sealed record LoginCommand(string Email, string Password) : IRequest<AuthResponseDto>;

public class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().WithMessage("Geçerli bir e-posta adresi girin.");
        RuleFor(x => x.Password).NotEmpty().MinimumLength(4).WithMessage("Şifre en az 4 karakter olmalıdır.");
    }
}

public class LoginCommandHandler(
    IUserRepository userRepository,
    AuthBusinessRules rules,
    ITokenHelper tokenHelper) : IRequestHandler<LoginCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(LoginCommand request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await userRepository.GetAsync(u => u.Email.ToLower() == email, enableTracking: false, cancellationToken: ct);
        var validUser = rules.EnsureUserValidForLogin(user, request.Password);

        var uiRole = RoleMapper.ToUiRole(validUser.Role);
        var token = tokenHelper.CreateToken(new TokenUserInfo(validUser.Id, validUser.Email, validUser.FullName, uiRole));

        return new AuthResponseDto(token.Token, token.Expiration, uiRole, RoleMapper.ToDto(validUser));
    }
}

public sealed record RegisterCommand(string FirstName, string LastName, string Email, string Password, string? Title) : IRequest<AuthResponseDto>;

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
    }
}

public class RegisterCommandHandler(
    IUserRepository userRepository,
    IWorkspaceRepository workspaceRepository,
    IWorkspaceMemberRepository workspaceMemberRepository,
    AuthBusinessRules rules,
    ITokenHelper tokenHelper) : IRequestHandler<RegisterCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(RegisterCommand request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        await rules.EmailMustNotExistAsync(email, ct);

        HashingHelper.CreatePasswordHash(request.Password, out var hash, out var salt);
        var user = new User(
            request.FirstName.Trim(),
            (request.LastName ?? string.Empty).Trim(),
            email,
            UserRole.Member,
            hash,
            salt,
            request.Title?.Trim(),
            $"https://api.dicebear.com/9.x/initials/svg?seed={Uri.EscapeDataString(request.FirstName.Trim())}");

        await userRepository.AddAsync(user, ct);

        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct);
        if (ws is not null)
            await workspaceMemberRepository.AddAsync(new WorkspaceMember(ws.Id, user.Id, user.Role), ct);

        var uiRole = RoleMapper.ToUiRole(user.Role);
        var token = tokenHelper.CreateToken(new TokenUserInfo(user.Id, user.Email, user.FullName, uiRole));
        return new AuthResponseDto(token.Token, token.Expiration, uiRole, RoleMapper.ToDto(user));
    }
}

public sealed record GetDemoAccountsQuery : IRequest<List<AuthUserDto>>;

public class GetDemoAccountsQueryHandler(IUserRepository userRepository) : IRequestHandler<GetDemoAccountsQuery, List<AuthUserDto>>
{
    public async Task<List<AuthUserDto>> Handle(GetDemoAccountsQuery request, CancellationToken ct)
    {
        var users = await userRepository.Query()
            .AsNoTracking()
            .OrderBy(u => u.Role)
            .ThenBy(u => u.FirstName)
            .Take(6)
            .ToListAsync(ct);

        return users.Select(RoleMapper.ToDto).ToList();
    }
}

public sealed record GetCurrentUserQuery : IRequest<AuthUserDto>;

public class GetCurrentUserQueryHandler(
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<GetCurrentUserQuery, AuthUserDto>
{
    public async Task<AuthUserDto> Handle(GetCurrentUserQuery request, CancellationToken ct)
    {
        var idStr = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(idStr, out var userId))
            throw new AuthorizationException("Oturum bilgisi bulunamadı.");

        var user = await userRepository.GetAsync(u => u.Id == userId, enableTracking: false, cancellationToken: ct)
            ?? throw new NotFoundException("Kullanıcı bulunamadı.");

        return RoleMapper.ToDto(user);
    }
}

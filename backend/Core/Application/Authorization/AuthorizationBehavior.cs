using System.Security.Claims;
using Core.CrossCuttingConcerns.Exceptions.Types;
using MediatR;
using Microsoft.AspNetCore.Http;

namespace Core.Application.Authorization;

public class AuthorizationBehavior<TRequest, TResponse>(IHttpContextAccessor httpContextAccessor)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>, ISecuredRequest
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        var user = httpContextAccessor.HttpContext?.User;
        var userRole = user?.FindFirst(ClaimTypes.Role)?.Value;

        if (string.IsNullOrWhiteSpace(userRole) ||
            !request.Roles.Any(r => r.Equals(userRole, StringComparison.OrdinalIgnoreCase)))
        {
            throw new AuthorizationException("Bu işlem için yetkiniz bulunmuyor.");
        }

        return await next();
    }
}

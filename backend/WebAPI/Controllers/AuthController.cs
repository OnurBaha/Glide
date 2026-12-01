using Application.Features.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/auth")]
public class AuthController : BaseController
{
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpGet("demo-accounts")]
    [AllowAnonymous]
    public async Task<IActionResult> GetDemoAccounts(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetDemoAccountsQuery(), ct));

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetCurrentUserQuery(), ct));
}

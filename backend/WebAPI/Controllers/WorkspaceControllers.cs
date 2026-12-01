using Application.Features.WorkspaceFeatures;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/users")]
[Authorize]
public class UsersController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetPeopleListQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMemberCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateMemberBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateMemberCommand(id, body.Name, body.Email, body.Role, body.Title, body.Avatar, body.Password, body.Status), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteMemberCommand(id), ct) });

    public sealed record UpdateMemberBody(string? Name, string? Email, string? Role, string? Title, string? Avatar, string? Password, bool? Status);
}

[Route("api/settings")]
[Authorize]
public class SettingsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetWorkspaceSettingsQuery(), ct));

    [HttpPatch]
    public async Task<IActionResult> Update([FromBody] UpdateWorkspaceSettingsCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpGet("health")]
    [AllowAnonymous]
    public async Task<IActionResult> Health(CancellationToken ct) =>
        Ok(await Mediator.Send(new CheckSystemHealthQuery(), ct));
}

[Route("api/automations")]
[Authorize]
public class AutomationsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetAutomationsListQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAutomationCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAutomationBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateAutomationCommand(id, body.Title, body.Trigger, body.Conditions, body.Action, body.Active, body.ProjectId), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteAutomationCommand(id), ct) });

    public sealed record UpdateAutomationBody(string? Title, string? Trigger, object? Conditions, object? Action, bool? Active, Guid? ProjectId);
}

[Route("api/reports")]
[Authorize]
public class ReportsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetReportsListQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReportCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteReportCommand(id), ct) });
}

[Route("api/aiInteractions")]
[Authorize]
public class AiInteractionsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetAiInteractionsQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAiInteractionCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));
}

[Route("api/ai")]
[Authorize]
public class AiProxyController : BaseController
{
    [HttpPost("chat")]
    public async Task<IActionResult> Chat([FromBody] ProxyAiChatCommand command, CancellationToken ct)
    {
        var content = await Mediator.Send(command, ct);
        return Ok(new { content });
    }
}

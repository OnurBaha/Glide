using Application.Features.Planning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/cycles")]
[Authorize]
public class CyclesController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] Guid? projectId, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetCyclesListQuery(projectId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCycleCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCycleBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateCycleCommand(id, body.Name, body.Desc ?? body.Description, body.Status, body.StartDate, body.EndDate, body.TargetVelocity), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteCycleCommand(id), ct) });

    public sealed record UpdateCycleBody(string? Name, string? Desc, string? Description, string? Status, string? StartDate, string? EndDate, int? TargetVelocity);
}

[Route("api/modules")]
[Authorize]
public class ModulesController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] Guid? projectId, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetModulesListQuery(projectId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateModuleCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateModuleBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateModuleCommand(id, body.Name, body.Desc ?? body.Description, body.LeadId, body.Status, body.StartDate, body.TargetDate), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteModuleCommand(id), ct) });

    public sealed record UpdateModuleBody(string? Name, string? Desc, string? Description, Guid? LeadId, string? Status, string? StartDate, string? TargetDate);
}

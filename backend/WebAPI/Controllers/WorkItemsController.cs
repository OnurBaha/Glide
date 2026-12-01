using Application.Features.WorkItems;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/workItems")]
[Authorize]
public class WorkItemsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] Guid? projectId, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetWorkItemsListQuery(projectId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWorkItemCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateWorkItemBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateWorkItemCommand(
            id,
            body.Title,
            body.Desc ?? body.Description,
            body.Status ?? body.State,
            ParseNullableGuid(body.CycleId, out var clearCycle),
            clearCycle,
            ParseNullableGuid(body.ModuleId, out var clearModule),
            clearModule,
            ParseNullableGuid(body.AssigneeId, out var clearAssignee),
            clearAssignee,
            body.Tags,
            body.DueDate,
            body.Priority,
            body.Points,
            body.TimeSpent,
            body.IsRunning), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteWorkItemCommand(id), ct) });

    [HttpPost("bulk-status")]
    public async Task<IActionResult> BulkStatus([FromBody] BulkUpdateWorkItemStatusCommand command, CancellationToken ct) =>
        Ok(new { updated = await Mediator.Send(command, ct) });

    [HttpPost("bulk-delete")]
    public async Task<IActionResult> BulkDelete([FromBody] BulkDeleteWorkItemsCommand command, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(command, ct) });

    [HttpPost("{id:guid}/toggle-timer")]
    public async Task<IActionResult> ToggleTimer(Guid id, CancellationToken ct) =>
        Ok(await Mediator.Send(new ToggleWorkItemTimerCommand(id), ct));

    [HttpPost("{id:guid}/comments")]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] AddCommentBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new AddWorkItemCommentCommand(id, body.Text), ct));

    private static Guid? ParseNullableGuid(string? raw, out bool clearField)
    {
        clearField = false;
        if (raw is null) return null;
        if (string.IsNullOrWhiteSpace(raw)) { clearField = true; return null; }
        return Guid.TryParse(raw, out var g) ? g : null;
    }

    public sealed record UpdateWorkItemBody(
        string? Title, string? Desc, string? Description, string? Status, string? State,
        string? CycleId, string? ModuleId, string? AssigneeId, List<string>? Tags,
        string? DueDate, string? Priority, int? Points, string? TimeSpent, bool? IsRunning);

    public sealed record AddCommentBody(string Text);
}

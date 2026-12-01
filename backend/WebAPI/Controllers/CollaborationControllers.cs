using Application.Features.Collaboration;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/docs")]
[Authorize]
public class DocsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] Guid? projectId, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetDocsListQuery(projectId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateDocCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDocBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateDocCommand(id, body.Title, body.Content, body.SharedWithGuest, body.LinkedWorkItemIds, body.Attachments), ct));

    [HttpPost("{id:guid}/comments")]
    public async Task<IActionResult> AddComment(Guid id, [FromBody] DocCommentBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new AddDocCommentCommand(id, body.Text), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteDocCommand(id), ct) });

    public sealed record UpdateDocBody(string? Title, string? Content, bool? SharedWithGuest, List<string>? LinkedWorkItemIds, List<object>? Attachments);
    public sealed record DocCommentBody(string Text);
}

[Route("api/customerRequests")]
[Authorize]
public class CustomerRequestsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetCustomerRequestsQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCustomerRequestCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRequestBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateCustomerRequestCommand(id, body.Title, body.Description, body.Priority, body.Status, body.ProjectId, body.ConvertedWorkItemId, body.IsArchived), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteCustomerRequestCommand(id), ct) });

    public sealed record UpdateRequestBody(string? Title, string? Description, string? Priority, string? Status, Guid? ProjectId, Guid? ConvertedWorkItemId, bool? IsArchived);
}

[Route("api/activities")]
[Authorize]
public class ActivitiesController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] Guid? projectId, [FromQuery] Guid? userId, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetActivitiesListQuery(projectId, userId), ct));
}

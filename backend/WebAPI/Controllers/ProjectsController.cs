using Application.Features.Projects;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

[Route("api/projects")]
[Authorize]
public class ProjectsController : BaseController
{
    [HttpGet]
    public async Task<IActionResult> GetList(CancellationToken ct) =>
        Ok(await Mediator.Send(new GetProjectsListQuery(), ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct) =>
        Ok(await Mediator.Send(new GetProjectByIdQuery(id), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectCommand command, CancellationToken ct) =>
        Ok(await Mediator.Send(command, ct));

    [HttpPatch("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProjectRequest body, CancellationToken ct) =>
        Ok(await Mediator.Send(new UpdateProjectCommand(
            id, body.Name, body.Key, body.Desc ?? body.Description, body.Org, body.Color,
            body.Status, body.StartDate, body.DueDate, body.Archived, body.Starred, body.OwnerId), ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        Ok(new { deleted = await Mediator.Send(new DeleteProjectCommand(id), ct) });

    [HttpPost("{id:guid}/members")]
    public async Task<IActionResult> AddMember(Guid id, [FromBody] AddProjectMemberBody body, CancellationToken ct) =>
        Ok(await Mediator.Send(new AddProjectMemberCommand(id, body.UserId, body.Role), ct));

    [HttpDelete("{id:guid}/members/{userId:guid}")]
    public async Task<IActionResult> RemoveMember(Guid id, Guid userId, CancellationToken ct) =>
        Ok(await Mediator.Send(new RemoveProjectMemberCommand(id, userId), ct));

    public sealed record UpdateProjectRequest(
        string? Name, string? Key, string? Desc, string? Description, string? Org, string? Color,
        string? Status, string? StartDate, string? DueDate, bool? Archived, bool? Starred, Guid? OwnerId);

    public sealed record AddProjectMemberBody(Guid UserId, string? Role);
}

using System.Security.Claims;
using System.Text.Json;
using Application.Services.Repositories;
using Core.Application.Rules;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Domain.Entities;
using Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.WorkItems;

public sealed record CommentDto(
    Guid Id,
    Guid UserId,
    string UserName,
    string Avatar,
    string Text,
    DateTime Timestamp);

public sealed record WorkItemDto(
    Guid Id,
    Guid ProjectId,
    string Title,
    string Desc,
    string Status,
    Guid? CycleId,
    Guid? ModuleId,
    Guid? AssigneeId,
    Guid? ReporterId,
    List<string> Tags,
    string DueDate,
    string Priority,
    int Points,
    string TimeSpent,
    bool IsRunning,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<CommentDto> Comments);

public static class WorkItemMapper
{
    public static WorkItemDto ToDto(WorkItem w)
    {
        var tags = ParseTags(w.TagsJson, w.Type);
        var comments = (w.Comments ?? [])
            .Where(c => c.DeletedDate == null)
            .OrderBy(c => c.CreatedDate)
            .Select(c => new CommentDto(
                c.Id,
                c.UserId,
                c.User?.FullName ?? "Ekip Üyesi",
                c.User?.AvatarUrl ?? string.Empty,
                c.Text,
                c.CreatedDate))
            .ToList();

        return new WorkItemDto(
            w.Id,
            w.ProjectId,
            w.Title,
            w.Description,
            ToUiStatus(w.Status),
            w.CycleId,
            w.ModuleId,
            w.AssigneeId,
            w.ReporterId,
            tags,
            w.DueDate?.ToString("yyyy-MM-dd") ?? string.Empty,
            ToUiPriority(w.Priority),
            w.Points,
            string.IsNullOrWhiteSpace(w.TimeSpent) ? "0dk" : w.TimeSpent,
            w.IsRunning,
            w.CreatedDate,
            w.UpdatedDate ?? w.CreatedDate,
            comments);
    }

    public static string ToUiStatus(WorkItemStatus status) => status switch
    {
        WorkItemStatus.Backlog or WorkItemStatus.Todo => "todo",
        WorkItemStatus.InProgress => "in_progress",
        WorkItemStatus.InReview => "in_review",
        WorkItemStatus.Done => "done",
        WorkItemStatus.Canceled => "canceled",
        _ => "todo"
    };

    public static WorkItemStatus ParseStatus(string? status) => (status ?? string.Empty).Trim().ToLowerInvariant() switch
    {
        "in_progress" or "in-progress" or "inprogress" => WorkItemStatus.InProgress,
        "in_review" or "in-review" or "inreview" => WorkItemStatus.InReview,
        "done" or "completed" => WorkItemStatus.Done,
        "canceled" or "cancelled" => WorkItemStatus.Canceled,
        "backlog" => WorkItemStatus.Backlog,
        _ => WorkItemStatus.Todo
    };

    public static string ToUiPriority(WorkItemPriority p) => p switch
    {
        WorkItemPriority.Low => "LOW",
        WorkItemPriority.Medium => "MEDIUM",
        WorkItemPriority.High => "HIGH",
        WorkItemPriority.Urgent => "HIGH",
        _ => "MEDIUM"
    };

    public static WorkItemPriority ParsePriority(string? p) => (p ?? string.Empty).Trim().ToUpperInvariant() switch
    {
        "LOW" => WorkItemPriority.Low,
        "URGENT" => WorkItemPriority.Urgent,
        "HIGH" => WorkItemPriority.High,
        _ => WorkItemPriority.Medium
    };

    private static List<string> ParseTags(string? tagsJson, WorkItemType type)
    {
        if (!string.IsNullOrWhiteSpace(tagsJson))
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<List<string>>(tagsJson);
                if (parsed is { Count: > 0 }) return parsed;
            }
            catch { }
        }
        return type == WorkItemType.Bug ? ["BUG"] : ["TASK"];
    }
}

public class WorkItemBusinessRules(IWorkItemRepository repo) : BaseBusinessRules
{
    public async Task<WorkItem> GetExistingOrThrowAsync(Guid id, CancellationToken ct)
    {
        var item = await repo.Query()
            .Include(w => w.Comments)
            .ThenInclude(c => c.User)
            .FirstOrDefaultAsync(w => w.Id == id, ct);

        return item ?? throw new NotFoundException($"İş öğesi bulunamadı (Id: {id}).");
    }
}

public sealed record GetWorkItemsListQuery(Guid? ProjectId = null) : IRequest<List<WorkItemDto>>;

public class GetWorkItemsListQueryHandler(IWorkItemRepository repo) : IRequestHandler<GetWorkItemsListQuery, List<WorkItemDto>>
{
    public async Task<List<WorkItemDto>> Handle(GetWorkItemsListQuery request, CancellationToken ct)
    {
        var q = repo.Query()
            .AsNoTracking()
            .Include(w => w.Comments)
            .ThenInclude(c => c.User)
            .AsQueryable();

        if (request.ProjectId.HasValue)
            q = q.Where(w => w.ProjectId == request.ProjectId.Value);

        var items = await q.OrderByDescending(w => w.UpdatedDate ?? w.CreatedDate).ToListAsync(ct);
        return items.Select(WorkItemMapper.ToDto).ToList();
    }
}

public sealed record CreateWorkItemCommand(
    Guid ProjectId,
    string Title,
    string? Desc,
    string? Status,
    Guid? CycleId,
    Guid? ModuleId,
    Guid? AssigneeId,
    List<string>? Tags,
    string? DueDate,
    string? Priority,
    int? Points) : IRequest<WorkItemDto>;

public class CreateWorkItemCommandValidator : AbstractValidator<CreateWorkItemCommand>
{
    public CreateWorkItemCommandValidator()
    {
        RuleFor(x => x.ProjectId).NotEmpty().WithMessage("Proje seçilmelidir.");
        RuleFor(x => x.Title).NotEmpty().MaximumLength(260).WithMessage("Görev başlığı zorunludur.");
    }
}

public class CreateWorkItemCommandHandler(
    IWorkItemRepository repo,
    IWorkspaceRepository workspaceRepository,
    IActivityRepository activityRepository,
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<CreateWorkItemCommand, WorkItemDto>
{
    public async Task<WorkItemDto> Handle(CreateWorkItemCommand request, CancellationToken ct)
    {
        var reporterId = ResolveUserId(httpContextAccessor)
            ?? (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));

        var tags = request.Tags is { Count: > 0 } ? request.Tags : ["TASK"];
        var type = tags.Any(t => t.Equals("BUG", StringComparison.OrdinalIgnoreCase)) ? WorkItemType.Bug : WorkItemType.Task;

        var item = new WorkItem(
            request.ProjectId,
            request.Title.Trim(),
            request.Desc?.Trim() ?? string.Empty,
            WorkItemMapper.ParseStatus(request.Status),
            WorkItemMapper.ParsePriority(request.Priority),
            type,
            request.Points ?? 1,
            request.AssigneeId,
            reporterId,
            request.CycleId,
            request.ModuleId,
            null,
            DateTime.TryParse(request.DueDate, out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null,
            JsonSerializer.Serialize(tags));

        await repo.AddAsync(item, ct);

        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct);
        if (ws is not null)
        {
            await activityRepository.AddAsync(new Activity(
                ws.Id, reporterId, "CREATED", "WorkItem", item.Id,
                $"\"{item.Title}\" görevini oluşturdu.", item.ProjectId) { TargetTitle = item.Title }, ct);
        }

        return WorkItemMapper.ToDto(item);
    }

    private static Guid? ResolveUserId(IHttpContextAccessor accessor)
    {
        var claim = accessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(claim, out var id) ? id : null;
    }
}

public sealed record UpdateWorkItemCommand(
    Guid Id,
    string? Title,
    string? Desc,
    string? Status,
    Guid? CycleId,
    bool ClearCycleId,
    Guid? ModuleId,
    bool ClearModuleId,
    Guid? AssigneeId,
    bool ClearAssigneeId,
    List<string>? Tags,
    string? DueDate,
    string? Priority,
    int? Points,
    string? TimeSpent,
    bool? IsRunning) : IRequest<WorkItemDto>;

public class UpdateWorkItemCommandHandler(
    IWorkItemRepository repo,
    WorkItemBusinessRules rules,
    IWorkspaceRepository workspaceRepository,
    IActivityRepository activityRepository,
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<UpdateWorkItemCommand, WorkItemDto>
{
    public async Task<WorkItemDto> Handle(UpdateWorkItemCommand request, CancellationToken ct)
    {
        var item = await rules.GetExistingOrThrowAsync(request.Id, ct);
        var prevStatus = item.Status;

        if (!string.IsNullOrWhiteSpace(request.Title)) item.Title = request.Title.Trim();
        if (request.Desc is not null) item.Description = request.Desc.Trim();
        if (!string.IsNullOrWhiteSpace(request.Status)) item.Status = WorkItemMapper.ParseStatus(request.Status);
        if (request.ClearCycleId) item.CycleId = null;
        else if (request.CycleId.HasValue) item.CycleId = request.CycleId;
        if (request.ClearModuleId) item.ModuleId = null;
        else if (request.ModuleId.HasValue) item.ModuleId = request.ModuleId;
        if (request.ClearAssigneeId) item.AssigneeId = null;
        else if (request.AssigneeId.HasValue) item.AssigneeId = request.AssigneeId;
        if (request.Tags is not null)
        {
            item.TagsJson = JsonSerializer.Serialize(request.Tags);
            item.Type = request.Tags.Any(t => t.Equals("BUG", StringComparison.OrdinalIgnoreCase)) ? WorkItemType.Bug : WorkItemType.Task;
        }
        if (request.DueDate is not null)
            item.DueDate = DateTime.TryParse(request.DueDate, out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
        if (!string.IsNullOrWhiteSpace(request.Priority)) item.Priority = WorkItemMapper.ParsePriority(request.Priority);
        if (request.Points.HasValue) item.Points = request.Points.Value;
        if (request.TimeSpent is not null) item.TimeSpent = request.TimeSpent;
        if (request.IsRunning.HasValue) item.IsRunning = request.IsRunning.Value;

        await repo.UpdateAsync(item, ct);

        if (prevStatus != item.Status)
        {
            var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct);
            var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var actorId = Guid.TryParse(claim, out var uid) ? uid : (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));
            if (ws is not null)
            {
                await activityRepository.AddAsync(new Activity(
                    ws.Id, actorId, "STATUS_CHANGED", "WorkItem", item.Id,
                    $"\"{item.Title}\" görevini {item.Status} durumuna taşıdı.", item.ProjectId) { TargetTitle = item.Title }, ct);
            }
        }

        return WorkItemMapper.ToDto(item);
    }
}

public sealed record DeleteWorkItemCommand(Guid Id) : IRequest<bool>;

public class DeleteWorkItemCommandHandler(IWorkItemRepository repo, WorkItemBusinessRules rules) : IRequestHandler<DeleteWorkItemCommand, bool>
{
    public async Task<bool> Handle(DeleteWorkItemCommand request, CancellationToken ct)
    {
        var item = await rules.GetExistingOrThrowAsync(request.Id, ct);
        await repo.DeleteAsync(item, permanent: false, ct);
        return true;
    }
}

public sealed record BulkUpdateWorkItemStatusCommand(List<Guid> Ids, string Status) : IRequest<int>;

public class BulkUpdateWorkItemStatusCommandHandler(IWorkItemRepository repo) : IRequestHandler<BulkUpdateWorkItemStatusCommand, int>
{
    public async Task<int> Handle(BulkUpdateWorkItemStatusCommand request, CancellationToken ct)
    {
        var targetStatus = WorkItemMapper.ParseStatus(request.Status);
        var items = await repo.Query().Where(w => request.Ids.Contains(w.Id)).ToListAsync(ct);
        foreach (var item in items)
            item.Status = targetStatus;
        if (items.Count > 0)
            await repo.UpdateRangeAsync(items, ct);
        return items.Count;
    }
}

public sealed record BulkDeleteWorkItemsCommand(List<Guid> Ids) : IRequest<int>;

public class BulkDeleteWorkItemsCommandHandler(IWorkItemRepository repo) : IRequestHandler<BulkDeleteWorkItemsCommand, int>
{
    public async Task<int> Handle(BulkDeleteWorkItemsCommand request, CancellationToken ct)
    {
        var items = await repo.Query().Where(w => request.Ids.Contains(w.Id)).ToListAsync(ct);
        if (items.Count > 0)
            await repo.DeleteRangeAsync(items, permanent: false, ct);
        return items.Count;
    }
}

public sealed record ToggleWorkItemTimerCommand(Guid Id) : IRequest<WorkItemDto>;

public class ToggleWorkItemTimerCommandHandler(IWorkItemRepository repo, WorkItemBusinessRules rules) : IRequestHandler<ToggleWorkItemTimerCommand, WorkItemDto>
{
    public async Task<WorkItemDto> Handle(ToggleWorkItemTimerCommand request, CancellationToken ct)
    {
        var item = await rules.GetExistingOrThrowAsync(request.Id, ct);
        var next = !item.IsRunning;

        if (next)
        {
            var running = await repo.Query().Where(w => w.Id != item.Id && w.IsRunning).ToListAsync(ct);
            foreach (var r in running) r.IsRunning = false;
            if (running.Count > 0) await repo.UpdateRangeAsync(running, ct);
        }

        item.IsRunning = next;
        await repo.UpdateAsync(item, ct);
        return WorkItemMapper.ToDto(item);
    }
}

public sealed record AddWorkItemCommentCommand(Guid WorkItemId, string Text) : IRequest<CommentDto>;

public class AddWorkItemCommentCommandValidator : AbstractValidator<AddWorkItemCommentCommand>
{
    public AddWorkItemCommentCommandValidator()
    {
        RuleFor(x => x.WorkItemId).NotEmpty();
        RuleFor(x => x.Text).NotEmpty().MaximumLength(4000);
    }
}

public class AddWorkItemCommentCommandHandler(
    ICommentRepository commentRepository,
    IUserRepository userRepository,
    IWorkspaceRepository workspaceRepository,
    IActivityRepository activityRepository,
    WorkItemBusinessRules rules,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<AddWorkItemCommentCommand, CommentDto>
{
    public async Task<CommentDto> Handle(AddWorkItemCommentCommand request, CancellationToken ct)
    {
        var item = await rules.GetExistingOrThrowAsync(request.WorkItemId, ct);
        var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var user = Guid.TryParse(claim, out var uid)
            ? await userRepository.GetAsync(u => u.Id == uid, enableTracking: false, cancellationToken: ct)
            : await userRepository.Query().AsNoTracking().FirstOrDefaultAsync(ct);

        if (user is null) throw new NotFoundException("Kullanıcı bulunamadı.");

        var comment = new Comment(user.Id, request.Text.Trim(), workItemId: item.Id);
        await commentRepository.AddAsync(comment, ct);

        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct);
        if (ws is not null)
        {
            await activityRepository.AddAsync(new Activity(
                ws.Id, user.Id, "COMMENTED", "WorkItem", item.Id,
                $"\"{item.Title}\" görevine yorum yaptı.", item.ProjectId) { TargetTitle = item.Title }, ct);
        }

        return new CommentDto(comment.Id, user.Id, user.FullName, user.AvatarUrl ?? string.Empty, comment.Text, comment.CreatedDate);
    }
}

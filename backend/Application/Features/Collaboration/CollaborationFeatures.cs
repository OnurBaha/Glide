using System.Security.Claims;
using System.Text.Json;
using Application.Features.WorkItems;
using Application.Services.Repositories;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Domain.Entities;
using Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Collaboration;

// ===================== DOCS =====================

public sealed record DocDto(
    Guid Id,
    Guid? ProjectId,
    Guid AuthorId,
    string Title,
    string Content,
    string Status,
    bool IsFile,
    bool SharedWithGuest,
    List<string> LinkedWorkItemIds,
    List<CommentDto> Comments,
    List<object> Attachments,
    DateTime UpdatedAt);

public static class CollaborationMapper
{
    public static DocDto ToDto(Doc d)
    {
        var linked = ParseJsonList<string>(d.LinkedWorkItemIdsJson);
        var attachments = ParseJsonList<object>(d.AttachmentsJson);
        var comments = (d.Comments ?? [])
            .Where(c => c.DeletedDate == null)
            .OrderBy(c => c.CreatedDate)
            .Select(c => new CommentDto(c.Id, c.UserId, c.User?.FullName ?? "Ekip Üyesi", c.User?.AvatarUrl ?? string.Empty, c.Text, c.CreatedDate))
            .ToList();

        return new DocDto(
            d.Id,
            d.ProjectId,
            d.AuthorId,
            d.Title,
            d.Content,
            d.Status,
            d.IsFile,
            d.SharedWithGuest,
            linked,
            comments,
            attachments,
            d.UpdatedDate ?? d.CreatedDate);
    }

    public static CustomerRequestDto ToDto(CustomerRequest r) => new(
        r.Id,
        r.ProjectId,
        r.ConvertedWorkItemId,
        r.Title,
        r.Description,
        r.RequesterName,
        r.RequesterEmail,
        WorkItemMapper.ToUiPriority(r.Priority),
        r.Status.ToString().ToLowerInvariant(),
        r.IsArchived,
        r.CreatedDate);

    public static RequestStatus ParseRequestStatus(string? s) => (s ?? string.Empty).Trim().ToLowerInvariant() switch
    {
        "triaged" or "reviewing" => RequestStatus.Triaged,
        "converted" or "accepted" => RequestStatus.Converted,
        "archived" => RequestStatus.Archived,
        "rejected" or "declined" => RequestStatus.Rejected,
        _ => RequestStatus.Inbox
    };

    private static List<T> ParseJsonList<T>(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try { return JsonSerializer.Deserialize<List<T>>(json) ?? []; }
        catch { return []; }
    }
}

public sealed record GetDocsListQuery(Guid? ProjectId = null) : IRequest<List<DocDto>>;

public class GetDocsListQueryHandler(IDocRepository repo) : IRequestHandler<GetDocsListQuery, List<DocDto>>
{
    public async Task<List<DocDto>> Handle(GetDocsListQuery request, CancellationToken ct)
    {
        var q = repo.Query().AsNoTracking().Include(d => d.Comments).ThenInclude(c => c.User).AsQueryable();
        if (request.ProjectId.HasValue) q = q.Where(d => d.ProjectId == request.ProjectId.Value);
        var list = await q.OrderByDescending(d => d.UpdatedDate ?? d.CreatedDate).ToListAsync(ct);
        return list.Select(CollaborationMapper.ToDto).ToList();
    }
}

public sealed record CreateDocCommand(
    Guid? ProjectId,
    string Title,
    string? Content,
    bool IsFile,
    bool SharedWithGuest,
    List<string>? LinkedWorkItemIds,
    List<object>? Attachments) : IRequest<DocDto>;

public class CreateDocCommandValidator : AbstractValidator<CreateDocCommand>
{
    public CreateDocCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(240);
    }
}

public class CreateDocCommandHandler(
    IDocRepository repo,
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<CreateDocCommand, DocDto>
{
    public async Task<DocDto> Handle(CreateDocCommand request, CancellationToken ct)
    {
        var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var authorId = Guid.TryParse(claim, out var uid) ? uid : (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));

        var doc = new Doc(request.Title.Trim(), request.Content ?? string.Empty, authorId, request.ProjectId)
        {
            IsFile = request.IsFile,
            SharedWithGuest = request.SharedWithGuest,
            LinkedWorkItemIdsJson = request.LinkedWorkItemIds is not null ? JsonSerializer.Serialize(request.LinkedWorkItemIds) : "[]",
            AttachmentsJson = request.Attachments is not null ? JsonSerializer.Serialize(request.Attachments) : "[]"
        };

        await repo.AddAsync(doc, ct);
        return CollaborationMapper.ToDto(doc);
    }
}

public sealed record UpdateDocCommand(
    Guid Id,
    string? Title,
    string? Content,
    bool? SharedWithGuest,
    List<string>? LinkedWorkItemIds,
    List<object>? Attachments) : IRequest<DocDto>;

public class UpdateDocCommandHandler(IDocRepository repo) : IRequestHandler<UpdateDocCommand, DocDto>
{
    public async Task<DocDto> Handle(UpdateDocCommand request, CancellationToken ct)
    {
        var doc = await repo.Query().Include(d => d.Comments).ThenInclude(c => c.User).FirstOrDefaultAsync(d => d.Id == request.Id, ct)
            ?? throw new NotFoundException("Doküman bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Title)) doc.Title = request.Title.Trim();
        if (request.Content is not null) doc.Content = request.Content;
        if (request.SharedWithGuest.HasValue) doc.SharedWithGuest = request.SharedWithGuest.Value;
        if (request.LinkedWorkItemIds is not null) doc.LinkedWorkItemIdsJson = JsonSerializer.Serialize(request.LinkedWorkItemIds);
        if (request.Attachments is not null) doc.AttachmentsJson = JsonSerializer.Serialize(request.Attachments);

        await repo.UpdateAsync(doc, ct);
        return CollaborationMapper.ToDto(doc);
    }
}

public sealed record AddDocCommentCommand(Guid DocId, string Text) : IRequest<DocDto>;

public class AddDocCommentCommandHandler(
    IDocRepository docRepository,
    ICommentRepository commentRepository,
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<AddDocCommentCommand, DocDto>
{
    public async Task<DocDto> Handle(AddDocCommentCommand request, CancellationToken ct)
    {
        var exists = await docRepository.AnyAsync(d => d.Id == request.DocId, cancellationToken: ct);
        if (!exists) throw new NotFoundException("Doküman bulunamadı.");

        var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userId = Guid.TryParse(claim, out var uid) ? uid : (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));

        await commentRepository.AddAsync(new Comment(userId, request.Text.Trim(), docId: request.DocId), ct);

        var updated = await docRepository.Query().AsNoTracking().Include(d => d.Comments).ThenInclude(c => c.User).FirstAsync(d => d.Id == request.DocId, ct);
        return CollaborationMapper.ToDto(updated);
    }
}

public sealed record DeleteDocCommand(Guid Id) : IRequest<bool>;

public class DeleteDocCommandHandler(IDocRepository repo) : IRequestHandler<DeleteDocCommand, bool>
{
    public async Task<bool> Handle(DeleteDocCommand request, CancellationToken ct)
    {
        var doc = await repo.GetAsync(d => d.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Doküman bulunamadı.");
        await repo.DeleteAsync(doc, permanent: false, ct);
        return true;
    }
}

// ===================== CUSTOMER REQUESTS =====================

public sealed record CustomerRequestDto(
    Guid Id,
    Guid? ProjectId,
    Guid? ConvertedWorkItemId,
    string Title,
    string Description,
    string RequesterName,
    string RequesterEmail,
    string Priority,
    string Status,
    bool IsArchived,
    DateTime CreatedAt);

public sealed record GetCustomerRequestsQuery : IRequest<List<CustomerRequestDto>>;

public class GetCustomerRequestsQueryHandler(ICustomerRequestRepository repo) : IRequestHandler<GetCustomerRequestsQuery, List<CustomerRequestDto>>
{
    public async Task<List<CustomerRequestDto>> Handle(GetCustomerRequestsQuery request, CancellationToken ct)
    {
        var list = await repo.Query().AsNoTracking().OrderByDescending(r => r.CreatedDate).ToListAsync(ct);
        return list.Select(CollaborationMapper.ToDto).ToList();
    }
}

public sealed record CreateCustomerRequestCommand(
    string Title,
    string? Description,
    string? RequesterName,
    string? RequesterEmail,
    string? Priority,
    Guid? ProjectId) : IRequest<CustomerRequestDto>;

public class CreateCustomerRequestCommandValidator : AbstractValidator<CreateCustomerRequestCommand>
{
    public CreateCustomerRequestCommandValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(240);
    }
}

public class CreateCustomerRequestCommandHandler(ICustomerRequestRepository repo) : IRequestHandler<CreateCustomerRequestCommand, CustomerRequestDto>
{
    public async Task<CustomerRequestDto> Handle(CreateCustomerRequestCommand request, CancellationToken ct)
    {
        var entity = new CustomerRequest(
            request.Title.Trim(),
            request.Description?.Trim() ?? string.Empty,
            string.IsNullOrWhiteSpace(request.RequesterName) ? "Müşteri" : request.RequesterName.Trim(),
            request.RequesterEmail?.Trim() ?? string.Empty,
            WorkItemMapper.ParsePriority(request.Priority),
            RequestStatus.Inbox,
            request.ProjectId);

        await repo.AddAsync(entity, ct);
        return CollaborationMapper.ToDto(entity);
    }
}

public sealed record UpdateCustomerRequestCommand(
    Guid Id,
    string? Title,
    string? Description,
    string? Priority,
    string? Status,
    Guid? ProjectId,
    Guid? ConvertedWorkItemId,
    bool? IsArchived) : IRequest<CustomerRequestDto>;

public class UpdateCustomerRequestCommandHandler(ICustomerRequestRepository repo) : IRequestHandler<UpdateCustomerRequestCommand, CustomerRequestDto>
{
    public async Task<CustomerRequestDto> Handle(UpdateCustomerRequestCommand request, CancellationToken ct)
    {
        var entity = await repo.GetAsync(r => r.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Müşteri talebi bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Title)) entity.Title = request.Title.Trim();
        if (request.Description is not null) entity.Description = request.Description.Trim();
        if (!string.IsNullOrWhiteSpace(request.Priority)) entity.Priority = WorkItemMapper.ParsePriority(request.Priority);
        if (!string.IsNullOrWhiteSpace(request.Status)) entity.Status = CollaborationMapper.ParseRequestStatus(request.Status);
        if (request.ProjectId.HasValue) entity.ProjectId = request.ProjectId;
        if (request.ConvertedWorkItemId.HasValue) entity.ConvertedWorkItemId = request.ConvertedWorkItemId;
        if (request.IsArchived.HasValue) entity.IsArchived = request.IsArchived.Value;

        await repo.UpdateAsync(entity, ct);
        return CollaborationMapper.ToDto(entity);
    }
}

public sealed record DeleteCustomerRequestCommand(Guid Id) : IRequest<bool>;

public class DeleteCustomerRequestCommandHandler(ICustomerRequestRepository repo) : IRequestHandler<DeleteCustomerRequestCommand, bool>
{
    public async Task<bool> Handle(DeleteCustomerRequestCommand request, CancellationToken ct)
    {
        var entity = await repo.GetAsync(r => r.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Müşteri talebi bulunamadı.");
        await repo.DeleteAsync(entity, permanent: false, ct);
        return true;
    }
}

// ===================== ACTIVITIES (REAL CHRONOLOGICAL STREAM) =====================

public sealed record ActivityDto(
    Guid Id,
    Guid? ProjectId,
    string ProjectName,
    string ProjectColor,
    Guid UserId,
    string UserName,
    string UserAvatar,
    string Action,
    string EntityType,
    Guid EntityId,
    string TargetTitle,
    string Details,
    DateTime Timestamp);

public sealed record GetActivitiesListQuery(Guid? ProjectId = null, Guid? UserId = null) : IRequest<List<ActivityDto>>;

public class GetActivitiesListQueryHandler(IActivityRepository repo) : IRequestHandler<GetActivitiesListQuery, List<ActivityDto>>
{
    public async Task<List<ActivityDto>> Handle(GetActivitiesListQuery request, CancellationToken ct)
    {
        var q = repo.Query()
            .AsNoTracking()
            .Include(a => a.User)
            .Include(a => a.Project)
            .AsQueryable();

        if (request.ProjectId.HasValue) q = q.Where(a => a.ProjectId == request.ProjectId.Value);
        if (request.UserId.HasValue) q = q.Where(a => a.UserId == request.UserId.Value);

        var items = await q.OrderByDescending(a => a.CreatedDate).Take(100).ToListAsync(ct);
        return items.Select(a => new ActivityDto(
            a.Id,
            a.ProjectId,
            a.Project?.Name ?? string.Empty,
            a.Project?.Color ?? "#6366f1",
            a.UserId,
            a.User?.FullName ?? "Ekip Üyesi",
            a.User?.AvatarUrl ?? string.Empty,
            a.ActionType,
            a.EntityType,
            a.EntityId,
            string.IsNullOrWhiteSpace(a.TargetTitle) ? a.Details : a.TargetTitle,
            a.Details,
            a.CreatedDate)).ToList();
    }
}

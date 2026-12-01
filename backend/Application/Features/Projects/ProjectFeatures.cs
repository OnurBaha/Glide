using System.Security.Claims;
using Application.Services.Repositories;
using Core.Application.Rules;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Domain.Entities;
using Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Projects;

public sealed record ProjectDto(
    Guid Id,
    Guid WorkspaceId,
    string Key,
    string Name,
    string Org,
    string Icon,
    string Color,
    string Status,
    string Health,
    string Desc,
    Guid OwnerId,
    string StartDate,
    string DueDate,
    bool Archived,
    bool Starred,
    List<Guid> Members);

public static class ProjectMapper
{
    public static ProjectDto ToDto(Project p)
    {
        var memberIds = p.Members?.Select(m => m.UserId).Distinct().ToList() ?? [];
        if (memberIds.Count == 0) memberIds.Add(p.OwnerId);

        var uiStatus = p.IsArchived ? "Paused" : p.Health switch
        {
            ProjectHealth.OnTrack => "On Track",
            ProjectHealth.AtRisk => "At Risk",
            ProjectHealth.OffTrack => "Behind",
            _ => "On Track"
        };

        return new ProjectDto(
            p.Id,
            p.WorkspaceId,
            string.IsNullOrWhiteSpace(p.Key) ? p.Name[..Math.Min(3, p.Name.Length)].ToUpperInvariant() : p.Key,
            p.Name,
            string.IsNullOrWhiteSpace(p.Organization) ? "Marmara Tech Hub" : p.Organization,
            string.IsNullOrWhiteSpace(p.Name) ? "P" : p.Name[..1].ToUpperInvariant(),
            string.IsNullOrWhiteSpace(p.Color) ? "#6366f1" : p.Color,
            uiStatus,
            p.Health.ToString(),
            p.Description,
            p.OwnerId,
            p.StartDate?.ToString("yyyy-MM-dd") ?? string.Empty,
            p.DueDate?.ToString("yyyy-MM-dd") ?? string.Empty,
            p.IsArchived,
            p.IsStarred,
            memberIds);
    }

    public static ProjectHealth ParseHealth(string? uiStatus) => (uiStatus ?? string.Empty).Trim().ToLowerInvariant() switch
    {
        "at risk" or "at-risk" or "atrisk" => ProjectHealth.AtRisk,
        "behind" or "off track" or "offtrack" => ProjectHealth.OffTrack,
        _ => ProjectHealth.OnTrack
    };

    public static DateTime? ParseDate(string? dateStr) =>
        DateTime.TryParse(dateStr, out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
}

public class ProjectBusinessRules(IProjectRepository projectRepository) : BaseBusinessRules
{
    public async Task<Project> GetExistingOrThrowAsync(Guid id, CancellationToken ct)
    {
        var project = await projectRepository.Query()
            .Include(p => p.Members)
            .FirstOrDefaultAsync(p => p.Id == id, ct);

        return project ?? throw new NotFoundException($"Proje bulunamadı (Id: {id}).");
    }
}

public sealed record GetProjectsListQuery : IRequest<List<ProjectDto>>;

public class GetProjectsListQueryHandler(IProjectRepository projectRepository) : IRequestHandler<GetProjectsListQuery, List<ProjectDto>>
{
    public async Task<List<ProjectDto>> Handle(GetProjectsListQuery request, CancellationToken ct)
    {
        var list = await projectRepository.Query()
            .AsNoTracking()
            .Include(p => p.Members)
            .OrderByDescending(p => p.IsStarred)
            .ThenByDescending(p => p.CreatedDate)
            .ToListAsync(ct);

        return list.Select(ProjectMapper.ToDto).ToList();
    }
}

public sealed record GetProjectByIdQuery(Guid Id) : IRequest<ProjectDto>;

public class GetProjectByIdQueryHandler(ProjectBusinessRules rules) : IRequestHandler<GetProjectByIdQuery, ProjectDto>
{
    public async Task<ProjectDto> Handle(GetProjectByIdQuery request, CancellationToken ct)
    {
        var p = await rules.GetExistingOrThrowAsync(request.Id, ct);
        return ProjectMapper.ToDto(p);
    }
}

public sealed record CreateProjectCommand(
    string Name,
    string? Key,
    string? Desc,
    string? Org,
    string? Color,
    string? Status,
    string? StartDate,
    string? DueDate,
    Guid? OwnerId,
    List<Guid>? Members) : IRequest<ProjectDto>;

public class CreateProjectCommandValidator : AbstractValidator<CreateProjectCommand>
{
    public CreateProjectCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(180).WithMessage("Proje adı zorunludur.");
    }
}

public class CreateProjectCommandHandler(
    IProjectRepository projectRepository,
    IProjectMemberRepository projectMemberRepository,
    IWorkspaceRepository workspaceRepository,
    IUserRepository userRepository,
    IDocRepository docRepository,
    IActivityRepository activityRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<CreateProjectCommand, ProjectDto>
{
    public async Task<ProjectDto> Handle(CreateProjectCommand request, CancellationToken ct)
    {
        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct)
            ?? throw new BusinessException("Aktif çalışma alanı bulunamadı.");

        var currentUserId = ResolveUserId(httpContextAccessor, request.OwnerId)
            ?? (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));

        var project = new Project
        {
            WorkspaceId = ws.Id,
            Key = string.IsNullOrWhiteSpace(request.Key) ? request.Name[..Math.Min(3, request.Name.Length)].ToUpperInvariant() : request.Key.Trim().ToUpperInvariant(),
            Name = request.Name.Trim(),
            Description = request.Desc?.Trim() ?? string.Empty,
            Organization = string.IsNullOrWhiteSpace(request.Org) ? ws.Organization : request.Org.Trim(),
            Color = string.IsNullOrWhiteSpace(request.Color) ? "#6366f1" : request.Color.Trim(),
            Status = "Active",
            Health = ProjectMapper.ParseHealth(request.Status),
            StartDate = ProjectMapper.ParseDate(request.StartDate) ?? DateTime.UtcNow,
            DueDate = ProjectMapper.ParseDate(request.DueDate),
            OwnerId = currentUserId
        };

        await projectRepository.AddAsync(project, ct);

        var memberIds = (request.Members is { Count: > 0 } ? request.Members : [currentUserId])
            .Append(currentUserId)
            .Distinct()
            .ToList();

        foreach (var uid in memberIds)
            await projectMemberRepository.AddAsync(new ProjectMember(project.Id, uid, uid == currentUserId ? "owner" : "developer"), ct);

        await docRepository.AddAsync(new Doc(
            $"{project.Name} — Başlangıç Rehberi",
            $"### Hoş Geldiniz!\n\n**{project.Name}** projesi için teknik dokümantasyon ve karar kayıtları burada tutulur.",
            currentUserId,
            project.Id), ct);

        await activityRepository.AddAsync(new Activity(
            ws.Id, currentUserId, "CREATED", "Project", project.Id,
            $"{project.Name} projesini oluşturdu.", project.Id) { TargetTitle = project.Name }, ct);

        var saved = await projectRepository.Query().AsNoTracking().Include(p => p.Members).FirstAsync(p => p.Id == project.Id, ct);
        return ProjectMapper.ToDto(saved);
    }

    private static Guid? ResolveUserId(IHttpContextAccessor accessor, Guid? explicitId)
    {
        if (explicitId.HasValue && explicitId.Value != Guid.Empty) return explicitId.Value;
        var claim = accessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(claim, out var id) ? id : null;
    }
}

public sealed record UpdateProjectCommand(
    Guid Id,
    string? Name,
    string? Key,
    string? Desc,
    string? Org,
    string? Color,
    string? Status,
    string? StartDate,
    string? DueDate,
    bool? Archived,
    bool? Starred,
    Guid? OwnerId) : IRequest<ProjectDto>;

public class UpdateProjectCommandHandler(
    IProjectRepository projectRepository,
    ProjectBusinessRules rules) : IRequestHandler<UpdateProjectCommand, ProjectDto>
{
    public async Task<ProjectDto> Handle(UpdateProjectCommand request, CancellationToken ct)
    {
        var project = await rules.GetExistingOrThrowAsync(request.Id, ct);

        if (!string.IsNullOrWhiteSpace(request.Name)) project.Name = request.Name.Trim();
        if (!string.IsNullOrWhiteSpace(request.Key)) project.Key = request.Key.Trim().ToUpperInvariant();
        if (request.Desc is not null) project.Description = request.Desc.Trim();
        if (!string.IsNullOrWhiteSpace(request.Org)) project.Organization = request.Org.Trim();
        if (!string.IsNullOrWhiteSpace(request.Color)) project.Color = request.Color.Trim();
        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            project.Health = ProjectMapper.ParseHealth(request.Status);
            if (request.Status.Equals("Paused", StringComparison.OrdinalIgnoreCase))
                project.Status = "Paused";
            else
                project.Status = "Active";
        }
        if (request.StartDate is not null) project.StartDate = ProjectMapper.ParseDate(request.StartDate);
        if (request.DueDate is not null) project.DueDate = ProjectMapper.ParseDate(request.DueDate);
        if (request.Archived.HasValue) project.IsArchived = request.Archived.Value;
        if (request.Starred.HasValue) project.IsStarred = request.Starred.Value;
        if (request.OwnerId.HasValue && request.OwnerId.Value != Guid.Empty) project.OwnerId = request.OwnerId.Value;

        await projectRepository.UpdateAsync(project, ct);
        return ProjectMapper.ToDto(project);
    }
}

public sealed record DeleteProjectCommand(Guid Id) : IRequest<bool>;

public class DeleteProjectCommandHandler(
    IProjectRepository projectRepository,
    ProjectBusinessRules rules) : IRequestHandler<DeleteProjectCommand, bool>
{
    public async Task<bool> Handle(DeleteProjectCommand request, CancellationToken ct)
    {
        var project = await rules.GetExistingOrThrowAsync(request.Id, ct);
        await projectRepository.DeleteAsync(project, permanent: false, ct);
        return true;
    }
}

public sealed record AddProjectMemberCommand(Guid ProjectId, Guid UserId, string? Role) : IRequest<ProjectDto>;

public class AddProjectMemberCommandHandler(
    IProjectMemberRepository projectMemberRepository,
    ProjectBusinessRules rules) : IRequestHandler<AddProjectMemberCommand, ProjectDto>
{
    public async Task<ProjectDto> Handle(AddProjectMemberCommand request, CancellationToken ct)
    {
        var project = await rules.GetExistingOrThrowAsync(request.ProjectId, ct);
        var exists = await projectMemberRepository.AnyAsync(
            m => m.ProjectId == request.ProjectId && m.UserId == request.UserId,
            cancellationToken: ct);

        if (!exists)
            await projectMemberRepository.AddAsync(new ProjectMember(request.ProjectId, request.UserId, request.Role ?? "developer"), ct);

        var refreshed = await rules.GetExistingOrThrowAsync(request.ProjectId, ct);
        return ProjectMapper.ToDto(refreshed);
    }
}

public sealed record RemoveProjectMemberCommand(Guid ProjectId, Guid UserId) : IRequest<ProjectDto>;

public class RemoveProjectMemberCommandHandler(
    IProjectMemberRepository projectMemberRepository,
    ProjectBusinessRules rules) : IRequestHandler<RemoveProjectMemberCommand, ProjectDto>
{
    public async Task<ProjectDto> Handle(RemoveProjectMemberCommand request, CancellationToken ct)
    {
        var pm = await projectMemberRepository.GetAsync(
            m => m.ProjectId == request.ProjectId && m.UserId == request.UserId,
            cancellationToken: ct);

        if (pm is not null)
            await projectMemberRepository.DeleteAsync(pm, permanent: true, ct);

        var refreshed = await rules.GetExistingOrThrowAsync(request.ProjectId, ct);
        return ProjectMapper.ToDto(refreshed);
    }
}

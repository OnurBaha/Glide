using Application.Services.Repositories;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Domain.Entities;
using Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Planning;

// ===================== CYCLES (SPRINTS) =====================

public sealed record CycleDto(
    Guid Id,
    Guid ProjectId,
    string Name,
    string Desc,
    string Status,
    string StartDate,
    string EndDate,
    int TargetVelocity);

public static class PlanningMapper
{
    public static CycleDto ToDto(Cycle c) => new(
        c.Id,
        c.ProjectId,
        c.Name,
        c.Description ?? string.Empty,
        c.Status.ToString().ToLowerInvariant(),
        c.StartDate?.ToString("yyyy-MM-dd") ?? string.Empty,
        c.EndDate?.ToString("yyyy-MM-dd") ?? string.Empty,
        c.TargetVelocity);

    public static CycleStatus ParseCycleStatus(string? s) => (s ?? string.Empty).Trim().ToLowerInvariant() switch
    {
        "active" => CycleStatus.Active,
        "completed" => CycleStatus.Completed,
        _ => CycleStatus.Draft
    };

    public static ModuleDto ToDto(Domain.Entities.Module m) => new(
        m.Id,
        m.ProjectId,
        m.LeadId,
        m.Name,
        m.Description ?? string.Empty,
        string.IsNullOrWhiteSpace(m.Status) ? "in_progress" : m.Status,
        m.StartDate?.ToString("yyyy-MM-dd") ?? string.Empty,
        m.TargetDate?.ToString("yyyy-MM-dd") ?? string.Empty);

    public static DateTime? ParseDate(string? s) =>
        DateTime.TryParse(s, out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
}

public sealed record GetCyclesListQuery(Guid? ProjectId = null) : IRequest<List<CycleDto>>;

public class GetCyclesListQueryHandler(ICycleRepository repo) : IRequestHandler<GetCyclesListQuery, List<CycleDto>>
{
    public async Task<List<CycleDto>> Handle(GetCyclesListQuery request, CancellationToken ct)
    {
        var q = repo.Query().AsNoTracking();
        if (request.ProjectId.HasValue) q = q.Where(c => c.ProjectId == request.ProjectId.Value);
        var list = await q.OrderByDescending(c => c.StartDate ?? c.CreatedDate).ToListAsync(ct);
        return list.Select(PlanningMapper.ToDto).ToList();
    }
}

public sealed record CreateCycleCommand(Guid ProjectId, string Name, string? Desc, string? Status, string? StartDate, string? EndDate, int? TargetVelocity) : IRequest<CycleDto>;

public class CreateCycleCommandValidator : AbstractValidator<CreateCycleCommand>
{
    public CreateCycleCommandValidator()
    {
        RuleFor(x => x.ProjectId).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(180);
    }
}

public class CreateCycleCommandHandler(ICycleRepository repo) : IRequestHandler<CreateCycleCommand, CycleDto>
{
    public async Task<CycleDto> Handle(CreateCycleCommand request, CancellationToken ct)
    {
        var status = PlanningMapper.ParseCycleStatus(request.Status);
        if (status == CycleStatus.Active)
        {
            var actives = await repo.Query().Where(c => c.ProjectId == request.ProjectId && c.Status == CycleStatus.Active).ToListAsync(ct);
            foreach (var a in actives) a.Status = CycleStatus.Completed;
            if (actives.Count > 0) await repo.UpdateRangeAsync(actives, ct);
        }

        var cycle = new Cycle(
            request.ProjectId,
            request.Name.Trim(),
            request.Desc?.Trim(),
            status,
            PlanningMapper.ParseDate(request.StartDate),
            PlanningMapper.ParseDate(request.EndDate),
            request.TargetVelocity ?? 0);

        await repo.AddAsync(cycle, ct);
        return PlanningMapper.ToDto(cycle);
    }
}

public sealed record UpdateCycleCommand(Guid Id, string? Name, string? Desc, string? Status, string? StartDate, string? EndDate, int? TargetVelocity) : IRequest<CycleDto>;

public class UpdateCycleCommandHandler(ICycleRepository repo) : IRequestHandler<UpdateCycleCommand, CycleDto>
{
    public async Task<CycleDto> Handle(UpdateCycleCommand request, CancellationToken ct)
    {
        var cycle = await repo.GetAsync(c => c.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Sprint bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Name)) cycle.Name = request.Name.Trim();
        if (request.Desc is not null) cycle.Description = request.Desc.Trim();
        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            var nextStatus = PlanningMapper.ParseCycleStatus(request.Status);
            if (nextStatus == CycleStatus.Active && cycle.Status != CycleStatus.Active)
            {
                var others = await repo.Query().Where(c => c.ProjectId == cycle.ProjectId && c.Id != cycle.Id && c.Status == CycleStatus.Active).ToListAsync(ct);
                foreach (var o in others) o.Status = CycleStatus.Completed;
                if (others.Count > 0) await repo.UpdateRangeAsync(others, ct);
            }
            cycle.Status = nextStatus;
        }
        if (request.StartDate is not null) cycle.StartDate = PlanningMapper.ParseDate(request.StartDate);
        if (request.EndDate is not null) cycle.EndDate = PlanningMapper.ParseDate(request.EndDate);
        if (request.TargetVelocity.HasValue) cycle.TargetVelocity = request.TargetVelocity.Value;

        await repo.UpdateAsync(cycle, ct);
        return PlanningMapper.ToDto(cycle);
    }
}

public sealed record DeleteCycleCommand(Guid Id) : IRequest<bool>;

public class DeleteCycleCommandHandler(ICycleRepository repo) : IRequestHandler<DeleteCycleCommand, bool>
{
    public async Task<bool> Handle(DeleteCycleCommand request, CancellationToken ct)
    {
        var cycle = await repo.GetAsync(c => c.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Sprint bulunamadı.");
        await repo.DeleteAsync(cycle, permanent: false, ct);
        return true;
    }
}

// ===================== MODULES (EPICS) =====================

public sealed record ModuleDto(
    Guid Id,
    Guid ProjectId,
    Guid? LeadId,
    string Name,
    string Desc,
    string Status,
    string StartDate,
    string TargetDate);

public sealed record GetModulesListQuery(Guid? ProjectId = null) : IRequest<List<ModuleDto>>;

public class GetModulesListQueryHandler(IModuleRepository repo) : IRequestHandler<GetModulesListQuery, List<ModuleDto>>
{
    public async Task<List<ModuleDto>> Handle(GetModulesListQuery request, CancellationToken ct)
    {
        var q = repo.Query().AsNoTracking();
        if (request.ProjectId.HasValue) q = q.Where(m => m.ProjectId == request.ProjectId.Value);
        var list = await q.OrderByDescending(m => m.CreatedDate).ToListAsync(ct);
        return list.Select(PlanningMapper.ToDto).ToList();
    }
}

public sealed record CreateModuleCommand(Guid ProjectId, string Name, string? Desc, Guid? LeadId, string? Status, string? StartDate, string? TargetDate) : IRequest<ModuleDto>;

public class CreateModuleCommandValidator : AbstractValidator<CreateModuleCommand>
{
    public CreateModuleCommandValidator()
    {
        RuleFor(x => x.ProjectId).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(180);
    }
}

public class CreateModuleCommandHandler(IModuleRepository repo) : IRequestHandler<CreateModuleCommand, ModuleDto>
{
    public async Task<ModuleDto> Handle(CreateModuleCommand request, CancellationToken ct)
    {
        var mod = new Domain.Entities.Module(
            request.ProjectId,
            request.Name.Trim(),
            request.Desc?.Trim(),
            request.LeadId,
            string.IsNullOrWhiteSpace(request.Status) ? "in_progress" : request.Status.Trim(),
            PlanningMapper.ParseDate(request.StartDate),
            PlanningMapper.ParseDate(request.TargetDate));

        await repo.AddAsync(mod, ct);
        return PlanningMapper.ToDto(mod);
    }
}

public sealed record UpdateModuleCommand(Guid Id, string? Name, string? Desc, Guid? LeadId, string? Status, string? StartDate, string? TargetDate) : IRequest<ModuleDto>;

public class UpdateModuleCommandHandler(IModuleRepository repo) : IRequestHandler<UpdateModuleCommand, ModuleDto>
{
    public async Task<ModuleDto> Handle(UpdateModuleCommand request, CancellationToken ct)
    {
        var mod = await repo.GetAsync(m => m.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Modül bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Name)) mod.Name = request.Name.Trim();
        if (request.Desc is not null) mod.Description = request.Desc.Trim();
        if (request.LeadId.HasValue) mod.LeadId = request.LeadId;
        if (!string.IsNullOrWhiteSpace(request.Status)) mod.Status = request.Status.Trim();
        if (request.StartDate is not null) mod.StartDate = PlanningMapper.ParseDate(request.StartDate);
        if (request.TargetDate is not null) mod.TargetDate = PlanningMapper.ParseDate(request.TargetDate);

        await repo.UpdateAsync(mod, ct);
        return PlanningMapper.ToDto(mod);
    }
}

public sealed record DeleteModuleCommand(Guid Id) : IRequest<bool>;

public class DeleteModuleCommandHandler(IModuleRepository repo) : IRequestHandler<DeleteModuleCommand, bool>
{
    public async Task<bool> Handle(DeleteModuleCommand request, CancellationToken ct)
    {
        var mod = await repo.GetAsync(m => m.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Modül bulunamadı.");
        await repo.DeleteAsync(mod, permanent: false, ct);
        return true;
    }
}

using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Application.Features.Auth;
using Application.Services.Repositories;
using Core.CrossCuttingConcerns.Exceptions.Types;
using Core.Security.Hashing;
using Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Application.Features.WorkspaceFeatures;

// ===================== PEOPLE / TEAM =====================

public sealed record GetPeopleListQuery : IRequest<List<AuthUserDto>>;

public class GetPeopleListQueryHandler(IUserRepository repo) : IRequestHandler<GetPeopleListQuery, List<AuthUserDto>>
{
    public async Task<List<AuthUserDto>> Handle(GetPeopleListQuery request, CancellationToken ct)
    {
        var users = await repo.Query().AsNoTracking().OrderBy(u => u.Role).ThenBy(u => u.FirstName).ToListAsync(ct);
        return users.Select(RoleMapper.ToDto).ToList();
    }
}

public sealed record CreateMemberCommand(string Name, string Email, string? Role, string? Title, string? Avatar, string? Password) : IRequest<AuthUserDto>;

public class CreateMemberCommandValidator : AbstractValidator<CreateMemberCommand>
{
    public CreateMemberCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(180);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
    }
}

public class CreateMemberCommandHandler(
    IUserRepository userRepository,
    IWorkspaceRepository workspaceRepository,
    IWorkspaceMemberRepository workspaceMemberRepository,
    AuthBusinessRules authRules) : IRequestHandler<CreateMemberCommand, AuthUserDto>
{
    public async Task<AuthUserDto> Handle(CreateMemberCommand request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        await authRules.EmailMustNotExistAsync(email, ct);

        var parts = request.Name.Trim().Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
        var firstName = parts[0];
        var lastName = parts.Length > 1 ? parts[1] : string.Empty;

        HashingHelper.CreatePasswordHash(string.IsNullOrWhiteSpace(request.Password) ? "password123" : request.Password, out var hash, out var salt);

        var role = RoleMapper.FromUiRole(request.Role);
        var user = new User(
            firstName,
            lastName,
            email,
            role,
            hash,
            salt,
            request.Title?.Trim(),
            string.IsNullOrWhiteSpace(request.Avatar)
                ? $"https://api.dicebear.com/9.x/initials/svg?seed={Uri.EscapeDataString(firstName)}"
                : request.Avatar.Trim());

        await userRepository.AddAsync(user, ct);

        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct);
        if (ws is not null)
            await workspaceMemberRepository.AddAsync(new WorkspaceMember(ws.Id, user.Id, role), ct);

        return RoleMapper.ToDto(user);
    }
}

public sealed record UpdateMemberCommand(Guid Id, string? Name, string? Email, string? Role, string? Title, string? Avatar, string? Password, bool? Status) : IRequest<AuthUserDto>;

public class UpdateMemberCommandHandler(IUserRepository repo) : IRequestHandler<UpdateMemberCommand, AuthUserDto>
{
    public async Task<AuthUserDto> Handle(UpdateMemberCommand request, CancellationToken ct)
    {
        var user = await repo.GetAsync(u => u.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Ekip üyesi bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            var parts = request.Name.Trim().Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
            user.FirstName = parts[0];
            user.LastName = parts.Length > 1 ? parts[1] : string.Empty;
        }
        if (!string.IsNullOrWhiteSpace(request.Email)) user.Email = request.Email.Trim().ToLowerInvariant();
        if (!string.IsNullOrWhiteSpace(request.Role)) user.Role = RoleMapper.FromUiRole(request.Role);
        if (request.Title is not null) user.Title = request.Title.Trim();
        if (request.Avatar is not null) user.AvatarUrl = request.Avatar.Trim();
        if (request.Status.HasValue) user.Status = request.Status.Value;
        if (!string.IsNullOrWhiteSpace(request.Password) && request.Password.Length >= 4)
        {
            HashingHelper.CreatePasswordHash(request.Password, out var hash, out var salt);
            user.PasswordHash = hash;
            user.PasswordSalt = salt;
        }

        await repo.UpdateAsync(user, ct);
        return RoleMapper.ToDto(user);
    }
}

public sealed record DeleteMemberCommand(Guid Id) : IRequest<bool>;

public class DeleteMemberCommandHandler(IUserRepository repo) : IRequestHandler<DeleteMemberCommand, bool>
{
    public async Task<bool> Handle(DeleteMemberCommand request, CancellationToken ct)
    {
        var user = await repo.GetAsync(u => u.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Ekip üyesi bulunamadı.");
        await repo.DeleteAsync(user, permanent: false, ct);
        return true;
    }
}

// ===================== WORKSPACE SETTINGS =====================

public sealed record WorkflowStateItem(string Id, string Name, string Color);

public sealed record WorkspaceSettingsDto(
    Guid WorkspaceId,
    string WorkspaceName,
    string WorkspaceSlug,
    string WorkspaceOrg,
    string Language,
    string Theme,
    bool NotificationsEnabled,
    string ApiKey,
    bool MockEnabled,
    int MockDelay,
    string MockUrl,
    string MockWebhookUrl,
    List<WorkflowStateItem> States,
    List<string> Labels);

public sealed record GetWorkspaceSettingsQuery : IRequest<WorkspaceSettingsDto>;

public class GetWorkspaceSettingsQueryHandler(
    IWorkspaceRepository workspaceRepository,
    IWorkspaceSettingRepository settingRepository) : IRequestHandler<GetWorkspaceSettingsQuery, WorkspaceSettingsDto>
{
    public async Task<WorkspaceSettingsDto> Handle(GetWorkspaceSettingsQuery request, CancellationToken ct)
    {
        var ws = await workspaceRepository.Query().AsNoTracking().FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Çalışma alanı bulunamadı.");
        var st = await settingRepository.GetAsync(s => s.WorkspaceId == ws.Id, enableTracking: false, cancellationToken: ct);

        return MapSettings(ws, st);
    }

    internal static WorkspaceSettingsDto MapSettings(Workspace ws, WorkspaceSetting? st)
    {
        var states = DeserializeOrDefault(st?.WorkflowStatesJson, new List<WorkflowStateItem>
        {
            new("todo", "Yapılacak", "bg-slate-100 text-slate-800 border-slate-200"),
            new("in_progress", "Devam Ediyor", "bg-blue-100 text-blue-800 border-blue-200"),
            new("in_review", "İncelemede", "bg-amber-100 text-amber-800 border-amber-200"),
            new("done", "Tamamlandı", "bg-emerald-100 text-emerald-800 border-emerald-200")
        });

        var labels = DeserializeOrDefault(st?.LabelsJson, new List<string> { "BACKEND", "FRONTEND", "BUG", "TASK", "API", "DB" });

        return new WorkspaceSettingsDto(
            ws.Id,
            ws.Name,
            ws.Slug,
            ws.Organization,
            st?.Language ?? "tr",
            st?.Theme ?? "light",
            st?.NotificationsEnabled ?? true,
            st?.ApiKey ?? string.Empty,
            st?.MockEnabled ?? false,
            st?.MockDelay ?? 250,
            st?.MockUrl ?? string.Empty,
            st?.MockWebhookUrl ?? string.Empty,
            states,
            labels);
    }

    private static T DeserializeOrDefault<T>(string? json, T fallback)
    {
        if (string.IsNullOrWhiteSpace(json)) return fallback;
        try { return JsonSerializer.Deserialize<T>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? fallback; }
        catch { return fallback; }
    }
}

public sealed record UpdateWorkspaceSettingsCommand(
    string? WorkspaceName,
    string? WorkspaceSlug,
    string? WorkspaceOrg,
    string? Language,
    string? Theme,
    bool? NotificationsEnabled,
    string? ApiKey,
    bool? MockEnabled,
    int? MockDelay,
    string? MockUrl,
    string? MockWebhookUrl,
    List<WorkflowStateItem>? States,
    List<string>? Labels) : IRequest<WorkspaceSettingsDto>;

public class UpdateWorkspaceSettingsCommandHandler(
    IWorkspaceRepository workspaceRepository,
    IWorkspaceSettingRepository settingRepository) : IRequestHandler<UpdateWorkspaceSettingsCommand, WorkspaceSettingsDto>
{
    public async Task<WorkspaceSettingsDto> Handle(UpdateWorkspaceSettingsCommand request, CancellationToken ct)
    {
        var ws = await workspaceRepository.Query().FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException("Çalışma alanı bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.WorkspaceName)) ws.Name = request.WorkspaceName.Trim();
        if (!string.IsNullOrWhiteSpace(request.WorkspaceSlug)) ws.Slug = request.WorkspaceSlug.Trim();
        if (!string.IsNullOrWhiteSpace(request.WorkspaceOrg)) ws.Organization = request.WorkspaceOrg.Trim();
        await workspaceRepository.UpdateAsync(ws, ct);

        var st = await settingRepository.GetAsync(s => s.WorkspaceId == ws.Id, cancellationToken: ct);
        var isNew = st is null;
        st ??= new WorkspaceSetting { WorkspaceId = ws.Id };

        if (!string.IsNullOrWhiteSpace(request.Language)) st.Language = request.Language.Trim();
        if (!string.IsNullOrWhiteSpace(request.Theme)) st.Theme = request.Theme.Trim();
        if (request.NotificationsEnabled.HasValue) st.NotificationsEnabled = request.NotificationsEnabled.Value;
        if (request.ApiKey is not null) st.ApiKey = request.ApiKey.Trim();
        if (request.MockEnabled.HasValue) st.MockEnabled = request.MockEnabled.Value;
        if (request.MockDelay.HasValue) st.MockDelay = request.MockDelay.Value;
        if (request.MockUrl is not null) st.MockUrl = request.MockUrl.Trim();
        if (request.MockWebhookUrl is not null) st.MockWebhookUrl = request.MockWebhookUrl.Trim();
        if (request.States is not null) st.WorkflowStatesJson = JsonSerializer.Serialize(request.States);
        if (request.Labels is not null) st.LabelsJson = JsonSerializer.Serialize(request.Labels);

        if (isNew) await settingRepository.AddAsync(st, ct);
        else await settingRepository.UpdateAsync(st, ct);

        return GetWorkspaceSettingsQueryHandler.MapSettings(ws, st);
    }
}

public sealed record HealthStatusDto(bool Healthy, string Database, int ProjectCount, int WorkItemCount, DateTime CheckedAtUtc);

public sealed record CheckSystemHealthQuery : IRequest<HealthStatusDto>;

public class CheckSystemHealthQueryHandler(
    IProjectRepository projectRepository,
    IWorkItemRepository workItemRepository) : IRequestHandler<CheckSystemHealthQuery, HealthStatusDto>
{
    public async Task<HealthStatusDto> Handle(CheckSystemHealthQuery request, CancellationToken ct)
    {
        var projects = await projectRepository.Query().CountAsync(ct);
        var items = await workItemRepository.Query().CountAsync(ct);
        return new HealthStatusDto(true, "PostgreSQL", projects, items, DateTime.UtcNow);
    }
}

// ===================== AUTOMATION RULES =====================

public sealed record AutomationRuleDto(
    Guid Id,
    Guid? ProjectId,
    string Title,
    string Trigger,
    object Conditions,
    object Action,
    bool Active);

public sealed record GetAutomationsListQuery : IRequest<List<AutomationRuleDto>>;

public class GetAutomationsListQueryHandler(IAutomationRuleRepository repo) : IRequestHandler<GetAutomationsListQuery, List<AutomationRuleDto>>
{
    public async Task<List<AutomationRuleDto>> Handle(GetAutomationsListQuery request, CancellationToken ct)
    {
        var list = await repo.Query().AsNoTracking().OrderByDescending(a => a.CreatedDate).ToListAsync(ct);
        return list.Select(MapRule).ToList();
    }

    internal static AutomationRuleDto MapRule(AutomationRule a)
    {
        object conditions = TryParseJson(a.ConditionsJson) ?? new List<object>();
        object action = TryParseJson(a.ActionConfigJson) is { } cfg
            ? new { type = a.Action, @params = cfg }
            : new { type = a.Action, @params = new { } };

        return new AutomationRuleDto(a.Id, a.ProjectId, a.Name, a.Trigger, conditions, action, a.IsActive);
    }

    private static object? TryParseJson(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        try { return JsonSerializer.Deserialize<JsonElement>(raw); }
        catch { return null; }
    }
}

public sealed record CreateAutomationCommand(Guid? ProjectId, string Title, string Trigger, object? Conditions, object? Action, bool Active = true) : IRequest<AutomationRuleDto>;

public class CreateAutomationCommandHandler(
    IAutomationRuleRepository repo,
    IWorkspaceRepository workspaceRepository) : IRequestHandler<CreateAutomationCommand, AutomationRuleDto>
{
    public async Task<AutomationRuleDto> Handle(CreateAutomationCommand request, CancellationToken ct)
    {
        var ws = await workspaceRepository.Query().FirstAsync(ct);
        var actionJson = request.Action is not null ? JsonSerializer.Serialize(request.Action) : "{}";
        var actionType = ExtractActionType(actionJson);

        var rule = new AutomationRule(
            ws.Id,
            request.Title.Trim(),
            request.Trigger?.Trim() ?? "item_status_changed",
            string.Empty,
            actionType,
            request.ProjectId,
            actionJson,
            request.Active)
        {
            ConditionsJson = request.Conditions is not null ? JsonSerializer.Serialize(request.Conditions) : "[]"
        };

        await repo.AddAsync(rule, ct);
        return GetAutomationsListQueryHandler.MapRule(rule);
    }

    private static string ExtractActionType(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.ValueKind == JsonValueKind.Object && doc.RootElement.TryGetProperty("type", out var t))
                return t.GetString() ?? "log_activity";
        }
        catch { }
        return "log_activity";
    }
}

public sealed record UpdateAutomationCommand(Guid Id, string? Title, string? Trigger, object? Conditions, object? Action, bool? Active, Guid? ProjectId) : IRequest<AutomationRuleDto>;

public class UpdateAutomationCommandHandler(IAutomationRuleRepository repo) : IRequestHandler<UpdateAutomationCommand, AutomationRuleDto>
{
    public async Task<AutomationRuleDto> Handle(UpdateAutomationCommand request, CancellationToken ct)
    {
        var rule = await repo.GetAsync(a => a.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Otomasyon kuralı bulunamadı.");

        if (!string.IsNullOrWhiteSpace(request.Title)) rule.Name = request.Title.Trim();
        if (!string.IsNullOrWhiteSpace(request.Trigger)) rule.Trigger = request.Trigger.Trim();
        if (request.Conditions is not null) rule.ConditionsJson = JsonSerializer.Serialize(request.Conditions);
        if (request.Action is not null) rule.ActionConfigJson = JsonSerializer.Serialize(request.Action);
        if (request.Active.HasValue) rule.IsActive = request.Active.Value;
        if (request.ProjectId.HasValue) rule.ProjectId = request.ProjectId;

        await repo.UpdateAsync(rule, ct);
        return GetAutomationsListQueryHandler.MapRule(rule);
    }
}

public sealed record DeleteAutomationCommand(Guid Id) : IRequest<bool>;

public class DeleteAutomationCommandHandler(IAutomationRuleRepository repo) : IRequestHandler<DeleteAutomationCommand, bool>
{
    public async Task<bool> Handle(DeleteAutomationCommand request, CancellationToken ct)
    {
        var rule = await repo.GetAsync(a => a.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Otomasyon kuralı bulunamadı.");
        await repo.DeleteAsync(rule, permanent: false, ct);
        return true;
    }
}

// ===================== SAVED REPORTS =====================

public sealed record SavedReportDto(Guid Id, Guid? ProjectId, string Title, string Type, string Content, DateTime CreatedAt);

public sealed record GetReportsListQuery : IRequest<List<SavedReportDto>>;

public class GetReportsListQueryHandler(ISavedReportRepository repo) : IRequestHandler<GetReportsListQuery, List<SavedReportDto>>
{
    public async Task<List<SavedReportDto>> Handle(GetReportsListQuery request, CancellationToken ct)
    {
        var list = await repo.Query().AsNoTracking().OrderByDescending(r => r.CreatedDate).ToListAsync(ct);
        return list.Select(r => new SavedReportDto(r.Id, r.ProjectId, r.Title, r.ReportType, r.Content, r.CreatedDate)).ToList();
    }
}

public sealed record CreateReportCommand(string Title, string? Type, string Content, Guid? ProjectId) : IRequest<SavedReportDto>;

public class CreateReportCommandHandler(
    ISavedReportRepository repo,
    IWorkspaceRepository workspaceRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<CreateReportCommand, SavedReportDto>
{
    public async Task<SavedReportDto> Handle(CreateReportCommand request, CancellationToken ct)
    {
        var ws = await workspaceRepository.Query().FirstAsync(ct);
        var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        Guid? userId = Guid.TryParse(claim, out var uid) ? uid : null;

        var report = new SavedReport(ws.Id, request.Title.Trim(), request.Type ?? "weekly", request.Content ?? string.Empty, request.ProjectId, userId);
        await repo.AddAsync(report, ct);
        return new SavedReportDto(report.Id, report.ProjectId, report.Title, report.ReportType, report.Content, report.CreatedDate);
    }
}

public sealed record DeleteReportCommand(Guid Id) : IRequest<bool>;

public class DeleteReportCommandHandler(ISavedReportRepository repo) : IRequestHandler<DeleteReportCommand, bool>
{
    public async Task<bool> Handle(DeleteReportCommand request, CancellationToken ct)
    {
        var report = await repo.GetAsync(r => r.Id == request.Id, cancellationToken: ct)
            ?? throw new NotFoundException("Rapor bulunamadı.");
        await repo.DeleteAsync(report, permanent: false, ct);
        return true;
    }
}

// ===================== AI INTERACTIONS + SERVER-SIDE PROXY =====================

public sealed record AiInteractionDto(Guid Id, Guid UserId, Guid? ProjectId, string Prompt, string Response, string ActionType, bool Accepted, DateTime CreatedAt);

public sealed record GetAiInteractionsQuery : IRequest<List<AiInteractionDto>>;

public class GetAiInteractionsQueryHandler(IAiInteractionRepository repo) : IRequestHandler<GetAiInteractionsQuery, List<AiInteractionDto>>
{
    public async Task<List<AiInteractionDto>> Handle(GetAiInteractionsQuery request, CancellationToken ct)
    {
        var list = await repo.Query().AsNoTracking().OrderByDescending(x => x.CreatedDate).Take(50).ToListAsync(ct);
        return list.Select(x => new AiInteractionDto(x.Id, x.UserId, x.ProjectId, x.Prompt, x.Response, x.ParsedActionType ?? "chat", x.IsApplied, x.CreatedDate)).ToList();
    }
}

public sealed record CreateAiInteractionCommand(Guid? ProjectId, string Prompt, string Response, string? ActionType, bool Accepted = false) : IRequest<AiInteractionDto>;

public class CreateAiInteractionCommandHandler(
    IAiInteractionRepository repo,
    IUserRepository userRepository,
    IHttpContextAccessor httpContextAccessor) : IRequestHandler<CreateAiInteractionCommand, AiInteractionDto>
{
    public async Task<AiInteractionDto> Handle(CreateAiInteractionCommand request, CancellationToken ct)
    {
        var claim = httpContextAccessor.HttpContext?.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userId = Guid.TryParse(claim, out var uid) ? uid : (await userRepository.Query().Select(u => u.Id).FirstAsync(ct));

        var entity = new AiInteraction(userId, request.Prompt, request.Response, "glide-proxy", request.ActionType, request.ProjectId, request.Accepted);
        await repo.AddAsync(entity, ct);
        return new AiInteractionDto(entity.Id, entity.UserId, entity.ProjectId, entity.Prompt, entity.Response, entity.ParsedActionType ?? "chat", entity.IsApplied, entity.CreatedDate);
    }
}

public sealed record AiChatMessageDto(string Role, string Content);
public sealed record ProxyAiChatCommand(List<AiChatMessageDto> Messages, int? MaxTokens, double? Temperature) : IRequest<string>;

public class ProxyAiChatCommandHandler(
    IHttpClientFactory httpClientFactory,
    IConfiguration configuration,
    IWorkspaceSettingRepository settingRepository) : IRequestHandler<ProxyAiChatCommand, string>
{
    private static readonly string[] FreeFallbackModels =
    [
        "openrouter/free",
        "meta-llama/llama-3.3-70b-instruct:free",
        "qwen/qwen3-coder:free",
        "google/gemma-3-27b-it:free"
    ];

    public async Task<string> Handle(ProxyAiChatCommand request, CancellationToken ct)
    {
        var settingsKey = (await settingRepository.Query().AsNoTracking().FirstOrDefaultAsync(ct))?.ApiKey;
        var apiKey = !string.IsNullOrWhiteSpace(settingsKey) ? settingsKey : configuration["AiOptions:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new BusinessException("AI API anahtarı yapılandırılmamış. Ayarlar > API sekmesinden veya appsettings.Development.json üzerinden ekleyin.");

        var apiUrl = configuration["AiOptions:ApiUrl"] ?? "https://openrouter.ai/api/v1/chat/completions";
        var configuredModel = configuration["AiOptions:DefaultModel"]?.Trim();

        // Only allow strictly free models unless user explicitly configures openrouter/free or a :free model
        var modelsToTry = new List<string>();
        if (!string.IsNullOrWhiteSpace(configuredModel) &&
            (configuredModel.Equals("openrouter/free", StringComparison.OrdinalIgnoreCase) ||
             configuredModel.EndsWith(":free", StringComparison.OrdinalIgnoreCase)) &&
            !configuredModel.Equals("google/gemini-2.0-flash-exp:free", StringComparison.OrdinalIgnoreCase))
        {
            modelsToTry.Add(configuredModel);
        }

        foreach (var fallback in FreeFallbackModels)
        {
            if (!modelsToTry.Contains(fallback, StringComparer.OrdinalIgnoreCase))
                modelsToTry.Add(fallback);
        }

        var client = httpClientFactory.CreateClient("AiProxy");
        string? lastError = null;
        int lastStatus = 500;

        foreach (var model in modelsToTry)
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, apiUrl);
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey.Trim());
            req.Headers.TryAddWithoutValidation("HTTP-Referer", "http://localhost:5173");
            req.Headers.TryAddWithoutValidation("X-Title", "Glide Project Management");

            var payload = new
            {
                model,
                messages = request.Messages.Select(m => new { role = m.Role, content = m.Content }),
                max_tokens = request.MaxTokens ?? 3072,
                temperature = request.Temperature ?? 0.4
            };

            req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            using var resp = await client.SendAsync(req, ct);
            var body = await resp.Content.ReadAsStringAsync(ct);

            if (resp.IsSuccessStatusCode)
            {
                using var doc = JsonDocument.Parse(body);
                if (doc.RootElement.TryGetProperty("choices", out var choices) && choices.GetArrayLength() > 0)
                {
                    var content = choices[0].GetProperty("message").GetProperty("content").GetString();
                    if (!string.IsNullOrWhiteSpace(content))
                        return content;
                }
            }

            lastStatus = (int)resp.StatusCode;
            lastError = ExtractProviderError(body);

            // Auth/credit errors won't be fixed by switching models; fail fast with a clear message
            if (lastStatus == 401)
                throw new BusinessException("OpenRouter API anahtarı geçersiz (HTTP 401). Anahtarınızı kontrol edin.");
            if (lastStatus == 402)
                throw new BusinessException("OpenRouter kredi limiti aşıldı (HTTP 402). Sadece ücretsiz modeller kullanılıyor; key limitinizi kontrol edin.");
        }

        throw new BusinessException(string.IsNullOrWhiteSpace(lastError)
            ? $"AI servisi yanıt veremedi (HTTP {lastStatus}). Lütfen biraz sonra tekrar deneyin."
            : $"AI servisi yanıt veremedi (HTTP {lastStatus}): {lastError}");
    }

    private static string? ExtractProviderError(string body)
    {
        if (string.IsNullOrWhiteSpace(body)) return null;
        try
        {
            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.TryGetProperty("error", out var err))
            {
                if (err.ValueKind == JsonValueKind.Object && err.TryGetProperty("message", out var msg))
                    return msg.GetString();
                if (err.ValueKind == JsonValueKind.String)
                    return err.GetString();
            }
        }
        catch { }
        return null;
    }
}

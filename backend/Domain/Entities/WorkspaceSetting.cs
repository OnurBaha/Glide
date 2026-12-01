namespace Domain.Entities;

public class WorkspaceSetting : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public string? ApiKey { get; set; }
    public bool MockEnabled { get; set; } = false;
    public int MockDelay { get; set; } = 300;
    public string? MockUrl { get; set; }
    public string? MockWebhookUrl { get; set; }
    public string Language { get; set; } = "tr";
    public string Theme { get; set; } = "light";
    public bool NotificationsEnabled { get; set; } = true;
    
    // Özelleştirilebilir iş akışı durumları ve etiketler (JSON)
    public string? WorkflowStatesJson { get; set; }
    public string? LabelsJson { get; set; }

    // Navigation Properties
    public virtual Workspace Workspace { get; set; } = null!;

    public WorkspaceSetting() { }

    public WorkspaceSetting(Guid workspaceId, string? apiKey = null, bool mockEnabled = false, int mockDelay = 300, string? workflowStatesJson = null, string? labelsJson = null)
    {
        WorkspaceId = workspaceId;
        ApiKey = apiKey;
        MockEnabled = mockEnabled;
        MockDelay = mockDelay;
        WorkflowStatesJson = workflowStatesJson;
        LabelsJson = labelsJson;
    }
}

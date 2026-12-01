namespace Domain.Entities;

public class AutomationRule : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public Guid? ProjectId { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Trigger { get; set; } = string.Empty;   // item_status_changed, item_created
    public string Condition { get; set; } = string.Empty; // status_equals_done, is_overdue
    public string? ConditionsJson { get; set; }
    public string Action { get; set; } = string.Empty;    // send_notification, assign_to_pm, generate_ai_report
    public string? ActionConfigJson { get; set; }         // JSON formatında ek parametreler
    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public virtual Workspace Workspace { get; set; } = null!;
    public virtual Project? Project { get; set; }

    public AutomationRule() { }

    public AutomationRule(Guid workspaceId, string name, string trigger, string condition, string action, Guid? projectId = null, string? actionConfigJson = null, bool isActive = true)
    {
        WorkspaceId = workspaceId;
        Name = name;
        Trigger = trigger;
        Condition = condition;
        Action = action;
        ProjectId = projectId;
        ActionConfigJson = actionConfigJson;
        IsActive = isActive;
    }
}

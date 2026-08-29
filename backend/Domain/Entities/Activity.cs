namespace Domain.Entities;

public class Activity : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public Guid? ProjectId { get; set; }
    public Guid UserId { get; set; }

    public string ActionType { get; set; } = string.Empty; // CREATED, UPDATED, DELETED, STATUS_CHANGED, COMMENTED
    public string EntityType { get; set; } = string.Empty; // WorkItem, Project, Cycle, Doc, Request
    public Guid EntityId { get; set; }
    public string Details { get; set; } = string.Empty;    // Örn: "Görevin durumunu 'In Progress' yaptı."

    // Navigation Properties
    public virtual Workspace Workspace { get; set; } = null!;
    public virtual Project? Project { get; set; }
    public virtual User User { get; set; } = null!;

    public Activity() { }

    public Activity(Guid workspaceId, Guid userId, string actionType, string entityType, Guid entityId, string details, Guid? projectId = null)
    {
        WorkspaceId = workspaceId;
        UserId = userId;
        ActionType = actionType;
        EntityType = entityType;
        EntityId = entityId;
        Details = details;
        ProjectId = projectId;
    }
}

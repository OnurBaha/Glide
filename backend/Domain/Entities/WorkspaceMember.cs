using Domain.Enums;

namespace Domain.Entities;

public class WorkspaceMember : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public Guid UserId { get; set; }
    public UserRole RoleInWorkspace { get; set; } = UserRole.Member;
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public virtual Workspace Workspace { get; set; } = null!;
    public virtual User User { get; set; } = null!;

    public WorkspaceMember() { }

    public WorkspaceMember(Guid workspaceId, Guid userId, UserRole roleInWorkspace)
    {
        WorkspaceId = workspaceId;
        UserId = userId;
        RoleInWorkspace = roleInWorkspace;
        JoinedAt = DateTime.UtcNow;
    }
}

namespace Domain.Entities;

public class ProjectMember : Entity<Guid>
{
    public Guid ProjectId { get; set; }
    public Guid UserId { get; set; }
    public string? RoleInProject { get; set; }

    // Navigation Properties
    public virtual Project Project { get; set; } = null!;
    public virtual User User { get; set; } = null!;

    public ProjectMember() { }

    public ProjectMember(Guid projectId, Guid userId, string? roleInProject = null)
    {
        ProjectId = projectId;
        UserId = userId;
        RoleInProject = roleInProject;
    }
}

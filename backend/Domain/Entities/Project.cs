using Domain.Enums;

namespace Domain.Entities;

public class Project : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "Active"; // Active, Planning, Completed, Archived
    public ProjectHealth Health { get; set; } = ProjectHealth.OnTrack;
    public DateTime? DueDate { get; set; }
    public Guid OwnerId { get; set; }

    // Navigation Properties
    public virtual Workspace Workspace { get; set; } = null!;
    public virtual User Owner { get; set; } = null!;
    public virtual ICollection<ProjectMember> Members { get; set; } = new List<ProjectMember>();
    public virtual ICollection<WorkItem> WorkItems { get; set; } = new List<WorkItem>();
    public virtual ICollection<Cycle> Cycles { get; set; } = new List<Cycle>();
    public virtual ICollection<Module> Modules { get; set; } = new List<Module>();
    public virtual ICollection<Doc> Docs { get; set; } = new List<Doc>();
    public virtual ICollection<CustomerRequest> CustomerRequests { get; set; } = new List<CustomerRequest>();

    public Project() { }

    public Project(Guid workspaceId, string name, string description, Guid ownerId, string status = "Active", ProjectHealth health = ProjectHealth.OnTrack, DateTime? dueDate = null)
    {
        WorkspaceId = workspaceId;
        Name = name;
        Description = description;
        OwnerId = ownerId;
        Status = status;
        Health = health;
        DueDate = dueDate;
    }
}

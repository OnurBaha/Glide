using Domain.Enums;

namespace Domain.Entities;

public class Project : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Organization { get; set; } = string.Empty;
    public string Color { get; set; } = "#6366f1";
    public string Status { get; set; } = "Active"; // Active, Planning, Completed, Archived
    public ProjectHealth Health { get; set; } = ProjectHealth.OnTrack;
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public bool IsArchived { get; set; } = false;
    public bool IsStarred { get; set; } = false;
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

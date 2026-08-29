using Domain.Enums;

namespace Domain.Entities;

public class Workspace : Entity<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Organization { get; set; } = string.Empty;
    public string Plan { get; set; } = "Free"; // Free, Pro, Enterprise
    public Guid OwnerId { get; set; }

    // Navigation Properties
    public virtual User Owner { get; set; } = null!;
    public virtual ICollection<WorkspaceMember> Members { get; set; } = new List<WorkspaceMember>();
    public virtual ICollection<Project> Projects { get; set; } = new List<Project>();
    public virtual ICollection<AutomationRule> AutomationRules { get; set; } = new List<AutomationRule>();
    public virtual WorkspaceSetting? Setting { get; set; }

    public Workspace() { }

    public Workspace(string name, string slug, string organization, string plan, Guid ownerId)
    {
        Name = name;
        Slug = slug;
        Organization = organization;
        Plan = plan;
        OwnerId = ownerId;
    }
}

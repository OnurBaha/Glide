namespace Domain.Entities;

public class Module : Entity<Guid>
{
    public Guid ProjectId { get; set; }
    public Guid? LeadId { get; set; } // Modül Lideri / Sorumlusu
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = "in_progress"; // backlog, in_progress, completed, paused
    public DateTime? StartDate { get; set; }
    public DateTime? TargetDate { get; set; }

    // Navigation Properties
    public virtual Project Project { get; set; } = null!;
    public virtual User? Lead { get; set; }
    public virtual ICollection<WorkItem> WorkItems { get; set; } = new List<WorkItem>();

    public Module() { }

    public Module(Guid projectId, string name, string? description = null, Guid? leadId = null, string status = "in_progress", DateTime? startDate = null, DateTime? targetDate = null)
    {
        ProjectId = projectId;
        Name = name;
        Description = description;
        LeadId = leadId;
        Status = status;
        StartDate = startDate;
        TargetDate = targetDate;
    }
}

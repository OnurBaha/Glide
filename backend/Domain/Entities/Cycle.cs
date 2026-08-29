using Domain.Enums;

namespace Domain.Entities;

public class Cycle : Entity<Guid>
{
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public CycleStatus Status { get; set; } = CycleStatus.Draft;
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int TargetVelocity { get; set; } = 0;

    // Navigation Properties
    public virtual Project Project { get; set; } = null!;
    public virtual ICollection<WorkItem> WorkItems { get; set; } = new List<WorkItem>();

    public Cycle() { }

    public Cycle(Guid projectId, string name, string? description = null, CycleStatus status = CycleStatus.Draft, DateTime? startDate = null, DateTime? endDate = null, int targetVelocity = 0)
    {
        ProjectId = projectId;
        Name = name;
        Description = description;
        Status = status;
        StartDate = startDate;
        EndDate = endDate;
        TargetVelocity = targetVelocity;
    }
}

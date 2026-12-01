using Domain.Enums;

namespace Domain.Entities;

public class WorkItem : Entity<Guid>
{
    public Guid ProjectId { get; set; }
    public Guid? CycleId { get; set; }          // Hangi Sprint'te?
    public Guid? ModuleId { get; set; }         // Hangi Modüle/Epik'e bağlı?
    public Guid? AssigneeId { get; set; }       // Atanan Kişi
    public Guid? ReporterId { get; set; }       // Görevi Oluşturan Kişi
    public Guid? ParentWorkItemId { get; set; } // Alt Görev (Sub-task) ise Üst Görev ID'si

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty; // Markdown formatında
    public WorkItemStatus Status { get; set; } = WorkItemStatus.Todo;
    public WorkItemPriority Priority { get; set; } = WorkItemPriority.Medium;
    public WorkItemType Type { get; set; } = WorkItemType.Feature;
    public int Points { get; set; } = 1; // Story Points (1, 2, 3, 5, 8...)
    public DateTime? DueDate { get; set; }
    public string? TagsJson { get; set; } // JSON formatında etiket dizisi: ["UI", "Backend"]
    public string TimeSpent { get; set; } = "0dk";
    public bool IsRunning { get; set; } = false;

    // Navigation Properties
    public virtual Project Project { get; set; } = null!;
    public virtual Cycle? Cycle { get; set; }
    public virtual Module? Module { get; set; }
    public virtual User? Assignee { get; set; }
    public virtual User? Reporter { get; set; }
    public virtual WorkItem? ParentWorkItem { get; set; }
    public virtual ICollection<WorkItem> SubTasks { get; set; } = new List<WorkItem>();
    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public virtual ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();

    public WorkItem() { }

    public WorkItem(
        Guid projectId,
        string title,
        string description,
        WorkItemStatus status = WorkItemStatus.Todo,
        WorkItemPriority priority = WorkItemPriority.Medium,
        WorkItemType type = WorkItemType.Feature,
        int points = 1,
        Guid? assigneeId = null,
        Guid? reporterId = null,
        Guid? cycleId = null,
        Guid? moduleId = null,
        Guid? parentWorkItemId = null,
        DateTime? dueDate = null,
        string? tagsJson = null)
    {
        ProjectId = projectId;
        Title = title;
        Description = description;
        Status = status;
        Priority = priority;
        Type = type;
        Points = points;
        AssigneeId = assigneeId;
        ReporterId = reporterId;
        CycleId = cycleId;
        ModuleId = moduleId;
        ParentWorkItemId = parentWorkItemId;
        DueDate = dueDate;
        TagsJson = tagsJson;
    }
}

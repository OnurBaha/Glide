using Domain.Enums;

namespace Domain.Entities;

public class CustomerRequest : Entity<Guid>
{
    public Guid? ProjectId { get; set; }
    public Guid? ConvertedWorkItemId { get; set; } // Göreve dönüştürüldüyse WorkItem ID
    public Guid? InternalRequesterId { get; set; } // Şirket içi personel açtıysa

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string RequesterName { get; set; } = string.Empty;
    public string RequesterEmail { get; set; } = string.Empty;
    public WorkItemPriority Priority { get; set; } = WorkItemPriority.Medium;
    public RequestStatus Status { get; set; } = RequestStatus.Inbox;

    // AI Triyaj Önerileri
    public WorkItemPriority? AiSuggestedPriority { get; set; }
    public Guid? AiSuggestedProjectId { get; set; }
    public Guid? AiSuggestedAssigneeId { get; set; }

    public bool IsArchived { get; set; } = false;

    // Navigation Properties
    public virtual Project? Project { get; set; }
    public virtual WorkItem? ConvertedWorkItem { get; set; }
    public virtual User? InternalRequester { get; set; }
    public virtual ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();

    public CustomerRequest() { }

    public CustomerRequest(
        string title,
        string description,
        string requesterName,
        string requesterEmail,
        WorkItemPriority priority = WorkItemPriority.Medium,
        RequestStatus status = RequestStatus.Inbox,
        Guid? projectId = null,
        Guid? internalRequesterId = null)
    {
        Title = title;
        Description = description;
        RequesterName = requesterName;
        RequesterEmail = requesterEmail;
        Priority = priority;
        Status = status;
        ProjectId = projectId;
        InternalRequesterId = internalRequesterId;
    }
}

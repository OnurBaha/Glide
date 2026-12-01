namespace Domain.Entities;

public class Doc : Entity<Guid>
{
    public Guid? ProjectId { get; set; }
    public Guid AuthorId { get; set; }
    public Guid? LinkedWorkItemId { get; set; } // Belirli bir göreve iliştirilmişse

    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty; // Markdown içerik
    public string Status { get; set; } = "published"; // draft, published, archived
    public bool IsFile { get; set; } = false;
    public bool SharedWithGuest { get; set; } = false;
    public string? LinkedWorkItemIdsJson { get; set; }
    public string? AttachmentsJson { get; set; }

    // Navigation Properties
    public virtual Project? Project { get; set; }
    public virtual User Author { get; set; } = null!;
    public virtual WorkItem? LinkedWorkItem { get; set; }
    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();

    public Doc() { }

    public Doc(string title, string content, Guid authorId, Guid? projectId = null, Guid? linkedWorkItemId = null, string status = "published")
    {
        Title = title;
        Content = content;
        AuthorId = authorId;
        ProjectId = projectId;
        LinkedWorkItemId = linkedWorkItemId;
        Status = status;
    }
}

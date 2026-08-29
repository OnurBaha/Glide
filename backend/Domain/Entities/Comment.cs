namespace Domain.Entities;

public class Comment : Entity<Guid>
{
    public Guid UserId { get; set; }
    public Guid? WorkItemId { get; set; } // Görev yorumu ise
    public Guid? DocId { get; set; }      // Doküman yorumu ise
    public string Text { get; set; } = string.Empty;

    // Navigation Properties
    public virtual User User { get; set; } = null!;
    public virtual WorkItem? WorkItem { get; set; }
    public virtual Doc? Doc { get; set; }

    public Comment() { }

    public Comment(Guid userId, string text, Guid? workItemId = null, Guid? docId = null)
    {
        UserId = userId;
        Text = text;
        WorkItemId = workItemId;
        DocId = docId;
    }
}

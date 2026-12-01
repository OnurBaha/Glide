namespace Domain.Entities;

public class SavedReport : Entity<Guid>
{
    public Guid WorkspaceId { get; set; }
    public Guid? ProjectId { get; set; }
    public Guid? CreatedByUserId { get; set; }

    public string Title { get; set; } = string.Empty;
    public string ReportType { get; set; } = "weekly";
    public string Content { get; set; } = string.Empty;
    public string? MetadataJson { get; set; }

    public virtual Workspace Workspace { get; set; } = null!;
    public virtual Project? Project { get; set; }
    public virtual User? CreatedByUser { get; set; }

    public SavedReport() { }

    public SavedReport(Guid workspaceId, string title, string reportType, string content, Guid? projectId = null, Guid? createdByUserId = null, string? metadataJson = null)
    {
        WorkspaceId = workspaceId;
        Title = title;
        ReportType = reportType;
        Content = content;
        ProjectId = projectId;
        CreatedByUserId = createdByUserId;
        MetadataJson = metadataJson;
    }
}

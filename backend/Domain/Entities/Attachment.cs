namespace Domain.Entities;

public class Attachment : Entity<Guid>
{
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty; // Sunucu diski veya Cloud Storage URL
    public long FileSize { get; set; }
    public string ContentType { get; set; } = string.Empty;

    public Guid? WorkItemId { get; set; }
    public Guid? CustomerRequestId { get; set; }

    // Navigation Properties
    public virtual WorkItem? WorkItem { get; set; }
    public virtual CustomerRequest? CustomerRequest { get; set; }

    public Attachment() { }

    public Attachment(string fileName, string filePath, long fileSize, string contentType, Guid? workItemId = null, Guid? customerRequestId = null)
    {
        FileName = fileName;
        FilePath = filePath;
        FileSize = fileSize;
        ContentType = contentType;
        WorkItemId = workItemId;
        CustomerRequestId = customerRequestId;
    }
}

namespace Domain.Entities;

public class AiInteraction : Entity<Guid>
{
    public Guid UserId { get; set; }
    public Guid? ProjectId { get; set; }
    public string Prompt { get; set; } = string.Empty;
    public string Response { get; set; } = string.Empty;
    public string ModelUsed { get; set; } = string.Empty; // gemini-2.0-flash, nemotron vb.
    public string? ParsedActionType { get; set; }         // task_suggestion, weekly_report, meeting_notes
    public bool IsApplied { get; set; } = false;

    // Navigation Properties
    public virtual User User { get; set; } = null!;
    public virtual Project? Project { get; set; }

    public AiInteraction() { }

    public AiInteraction(Guid userId, string prompt, string response, string modelUsed, string? parsedActionType = null, Guid? projectId = null, bool isApplied = false)
    {
        UserId = userId;
        Prompt = prompt;
        Response = response;
        ModelUsed = modelUsed;
        ParsedActionType = parsedActionType;
        ProjectId = projectId;
        IsApplied = isApplied;
    }
}

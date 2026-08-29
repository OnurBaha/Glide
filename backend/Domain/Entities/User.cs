using Domain.Enums;

namespace Domain.Entities;

public class User : Entity<Guid>
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{FirstName} {LastName}".Trim();
    public string Email { get; set; } = string.Empty;
    public string? Title { get; set; } // Örn: Kıdemli Yazılım Mühendisi
    public string? AvatarUrl { get; set; }
    public UserRole Role { get; set; } = UserRole.Member;
    public byte[] PasswordHash { get; set; } = Array.Empty<byte>();
    public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();
    public bool Status { get; set; } = true;

    // Navigation Properties
    public virtual ICollection<WorkspaceMember> WorkspaceMemberships { get; set; } = new List<WorkspaceMember>();
    public virtual ICollection<ProjectMember> ProjectMemberships { get; set; } = new List<ProjectMember>();
    public virtual ICollection<WorkItem> AssignedWorkItems { get; set; } = new List<WorkItem>();
    public virtual ICollection<WorkItem> ReportedWorkItems { get; set; } = new List<WorkItem>();
    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public virtual ICollection<Activity> Activities { get; set; } = new List<Activity>();

    public User() { }

    public User(
        string firstName,
        string lastName,
        string email,
        UserRole role,
        byte[] passwordHash,
        byte[] passwordSalt,
        string? title = null,
        string? avatarUrl = null,
        bool status = true)
    {
        FirstName = firstName;
        LastName = lastName;
        Email = email;
        Role = role;
        PasswordHash = passwordHash;
        PasswordSalt = passwordSalt;
        Title = title;
        AvatarUrl = avatarUrl;
        Status = status;
    }
}

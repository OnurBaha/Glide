using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistance.EntityConfigurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> b)
    {
        b.ToTable("Users");
        b.HasKey(x => x.Id);
        b.Property(x => x.FirstName).IsRequired().HasMaxLength(100);
        b.Property(x => x.LastName).HasMaxLength(100);
        b.Property(x => x.Email).IsRequired().HasMaxLength(200);
        b.Property(x => x.Title).HasMaxLength(150);
        b.Property(x => x.AvatarUrl).HasMaxLength(500);
        b.Ignore(x => x.FullName);
        b.HasIndex(x => x.Email).IsUnique();
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class WorkspaceConfiguration : IEntityTypeConfiguration<Workspace>
{
    public void Configure(EntityTypeBuilder<Workspace> b)
    {
        b.ToTable("Workspaces");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(180);
        b.Property(x => x.Slug).IsRequired().HasMaxLength(120);
        b.Property(x => x.Organization).HasMaxLength(180);
        b.Property(x => x.Plan).HasMaxLength(40);
        b.HasIndex(x => x.Slug).IsUnique();
        b.HasOne(x => x.Owner).WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class WorkspaceMemberConfiguration : IEntityTypeConfiguration<WorkspaceMember>
{
    public void Configure(EntityTypeBuilder<WorkspaceMember> b)
    {
        b.ToTable("WorkspaceMembers");
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.WorkspaceId, x.UserId }).IsUnique();
        b.HasOne(x => x.Workspace).WithMany(w => w.Members).HasForeignKey(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.User).WithMany(u => u.WorkspaceMemberships).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class WorkspaceSettingConfiguration : IEntityTypeConfiguration<WorkspaceSetting>
{
    public void Configure(EntityTypeBuilder<WorkspaceSetting> b)
    {
        b.ToTable("WorkspaceSettings");
        b.HasKey(x => x.Id);
        b.HasIndex(x => x.WorkspaceId).IsUnique();
        b.Property(x => x.Language).HasMaxLength(20);
        b.Property(x => x.Theme).HasMaxLength(20);
        b.HasOne(x => x.Workspace).WithOne(w => w.Setting).HasForeignKey<WorkspaceSetting>(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> b)
    {
        b.ToTable("Projects");
        b.HasKey(x => x.Id);
        b.Property(x => x.Key).HasMaxLength(20);
        b.Property(x => x.Name).IsRequired().HasMaxLength(180);
        b.Property(x => x.Organization).HasMaxLength(180);
        b.Property(x => x.Color).HasMaxLength(30);
        b.Property(x => x.Status).HasMaxLength(40);
        b.HasOne(x => x.Workspace).WithMany(w => w.Projects).HasForeignKey(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Owner).WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class ProjectMemberConfiguration : IEntityTypeConfiguration<ProjectMember>
{
    public void Configure(EntityTypeBuilder<ProjectMember> b)
    {
        b.ToTable("ProjectMembers");
        b.HasKey(x => x.Id);
        b.Property(x => x.RoleInProject).HasMaxLength(60);
        b.HasIndex(x => new { x.ProjectId, x.UserId });
        b.HasOne(x => x.Project).WithMany(p => p.Members).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.User).WithMany(u => u.ProjectMemberships).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class CycleConfiguration : IEntityTypeConfiguration<Cycle>
{
    public void Configure(EntityTypeBuilder<Cycle> b)
    {
        b.ToTable("Cycles");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(180);
        b.HasOne(x => x.Project).WithMany(p => p.Cycles).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class ModuleConfiguration : IEntityTypeConfiguration<Domain.Entities.Module>
{
    public void Configure(EntityTypeBuilder<Domain.Entities.Module> b)
    {
        b.ToTable("Modules");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(180);
        b.Property(x => x.Status).HasMaxLength(40);
        b.HasOne(x => x.Project).WithMany(p => p.Modules).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Lead).WithMany().HasForeignKey(x => x.LeadId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class WorkItemConfiguration : IEntityTypeConfiguration<WorkItem>
{
    public void Configure(EntityTypeBuilder<WorkItem> b)
    {
        b.ToTable("WorkItems");
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).IsRequired().HasMaxLength(260);
        b.Property(x => x.TimeSpent).HasMaxLength(40);
        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.Status);
        b.HasOne(x => x.Project).WithMany(p => p.WorkItems).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Cycle).WithMany(c => c.WorkItems).HasForeignKey(x => x.CycleId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.Module).WithMany(m => m.WorkItems).HasForeignKey(x => x.ModuleId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.Assignee).WithMany(u => u.AssignedWorkItems).HasForeignKey(x => x.AssigneeId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.Reporter).WithMany(u => u.ReportedWorkItems).HasForeignKey(x => x.ReporterId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.ParentWorkItem).WithMany(w => w.SubTasks).HasForeignKey(x => x.ParentWorkItemId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class CommentConfiguration : IEntityTypeConfiguration<Comment>
{
    public void Configure(EntityTypeBuilder<Comment> b)
    {
        b.ToTable("Comments");
        b.HasKey(x => x.Id);
        b.Property(x => x.Text).IsRequired().HasMaxLength(4000);
        b.HasOne(x => x.User).WithMany(u => u.Comments).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.WorkItem).WithMany(w => w.Comments).HasForeignKey(x => x.WorkItemId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Doc).WithMany(d => d.Comments).HasForeignKey(x => x.DocId).OnDelete(DeleteBehavior.Cascade);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class AttachmentConfiguration : IEntityTypeConfiguration<Attachment>
{
    public void Configure(EntityTypeBuilder<Attachment> b)
    {
        b.ToTable("Attachments");
        b.HasKey(x => x.Id);
        b.Property(x => x.FileName).IsRequired().HasMaxLength(260);
        b.Property(x => x.FilePath).IsRequired().HasMaxLength(1000);
        b.Property(x => x.ContentType).HasMaxLength(120);
        b.HasOne(x => x.WorkItem).WithMany(w => w.Attachments).HasForeignKey(x => x.WorkItemId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.CustomerRequest).WithMany(r => r.Attachments).HasForeignKey(x => x.CustomerRequestId).OnDelete(DeleteBehavior.Cascade);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class DocConfiguration : IEntityTypeConfiguration<Doc>
{
    public void Configure(EntityTypeBuilder<Doc> b)
    {
        b.ToTable("Docs");
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).IsRequired().HasMaxLength(240);
        b.Property(x => x.Status).HasMaxLength(40);
        b.HasOne(x => x.Project).WithMany(p => p.Docs).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Author).WithMany().HasForeignKey(x => x.AuthorId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.LinkedWorkItem).WithMany().HasForeignKey(x => x.LinkedWorkItemId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class CustomerRequestConfiguration : IEntityTypeConfiguration<CustomerRequest>
{
    public void Configure(EntityTypeBuilder<CustomerRequest> b)
    {
        b.ToTable("CustomerRequests");
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).IsRequired().HasMaxLength(240);
        b.Property(x => x.RequesterName).HasMaxLength(160);
        b.Property(x => x.RequesterEmail).HasMaxLength(200);
        b.HasOne(x => x.Project).WithMany(p => p.CustomerRequests).HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.ConvertedWorkItem).WithMany().HasForeignKey(x => x.ConvertedWorkItemId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.InternalRequester).WithMany().HasForeignKey(x => x.InternalRequesterId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class ActivityConfiguration : IEntityTypeConfiguration<Activity>
{
    public void Configure(EntityTypeBuilder<Activity> b)
    {
        b.ToTable("Activities");
        b.HasKey(x => x.Id);
        b.Property(x => x.ActionType).IsRequired().HasMaxLength(60);
        b.Property(x => x.EntityType).IsRequired().HasMaxLength(60);
        b.Property(x => x.TargetTitle).HasMaxLength(260);
        b.Property(x => x.Details).HasMaxLength(1000);
        b.HasIndex(x => x.CreatedDate);
        b.HasOne(x => x.Workspace).WithMany().HasForeignKey(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Project).WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.User).WithMany(u => u.Activities).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class AutomationRuleConfiguration : IEntityTypeConfiguration<AutomationRule>
{
    public void Configure(EntityTypeBuilder<AutomationRule> b)
    {
        b.ToTable("AutomationRules");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(200);
        b.Property(x => x.Trigger).HasMaxLength(120);
        b.Property(x => x.Condition).HasMaxLength(200);
        b.Property(x => x.Action).HasMaxLength(120);
        b.HasOne(x => x.Workspace).WithMany(w => w.AutomationRules).HasForeignKey(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Project).WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class AiInteractionConfiguration : IEntityTypeConfiguration<AiInteraction>
{
    public void Configure(EntityTypeBuilder<AiInteraction> b)
    {
        b.ToTable("AiInteractions");
        b.HasKey(x => x.Id);
        b.Property(x => x.ModelUsed).HasMaxLength(120);
        b.Property(x => x.ParsedActionType).HasMaxLength(80);
        b.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Project).WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

public class SavedReportConfiguration : IEntityTypeConfiguration<SavedReport>
{
    public void Configure(EntityTypeBuilder<SavedReport> b)
    {
        b.ToTable("SavedReports");
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).IsRequired().HasMaxLength(220);
        b.Property(x => x.ReportType).HasMaxLength(60);
        b.HasOne(x => x.Workspace).WithMany().HasForeignKey(x => x.WorkspaceId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Project).WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(x => x.CreatedByUser).WithMany().HasForeignKey(x => x.CreatedByUserId).OnDelete(DeleteBehavior.SetNull);
        b.HasQueryFilter(x => x.DeletedDate == null);
    }
}

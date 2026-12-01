using Application.Services.Repositories;
using Domain.Entities;
using Persistance.Contexts;

namespace Persistance.Repositories;

public class WorkspaceRepository(GlideDbContext context) : EfRepositoryBase<Workspace, Guid, GlideDbContext>(context), IWorkspaceRepository { }
public class WorkspaceMemberRepository(GlideDbContext context) : EfRepositoryBase<WorkspaceMember, Guid, GlideDbContext>(context), IWorkspaceMemberRepository { }
public class WorkspaceSettingRepository(GlideDbContext context) : EfRepositoryBase<WorkspaceSetting, Guid, GlideDbContext>(context), IWorkspaceSettingRepository { }
public class UserRepository(GlideDbContext context) : EfRepositoryBase<User, Guid, GlideDbContext>(context), IUserRepository { }
public class ProjectRepository(GlideDbContext context) : EfRepositoryBase<Project, Guid, GlideDbContext>(context), IProjectRepository { }
public class ProjectMemberRepository(GlideDbContext context) : EfRepositoryBase<ProjectMember, Guid, GlideDbContext>(context), IProjectMemberRepository { }
public class CycleRepository(GlideDbContext context) : EfRepositoryBase<Cycle, Guid, GlideDbContext>(context), ICycleRepository { }
public class ModuleRepository(GlideDbContext context) : EfRepositoryBase<Domain.Entities.Module, Guid, GlideDbContext>(context), IModuleRepository { }
public class WorkItemRepository(GlideDbContext context) : EfRepositoryBase<WorkItem, Guid, GlideDbContext>(context), IWorkItemRepository { }
public class CommentRepository(GlideDbContext context) : EfRepositoryBase<Comment, Guid, GlideDbContext>(context), ICommentRepository { }
public class AttachmentRepository(GlideDbContext context) : EfRepositoryBase<Attachment, Guid, GlideDbContext>(context), IAttachmentRepository { }
public class DocRepository(GlideDbContext context) : EfRepositoryBase<Doc, Guid, GlideDbContext>(context), IDocRepository { }
public class CustomerRequestRepository(GlideDbContext context) : EfRepositoryBase<CustomerRequest, Guid, GlideDbContext>(context), ICustomerRequestRepository { }
public class ActivityRepository(GlideDbContext context) : EfRepositoryBase<Activity, Guid, GlideDbContext>(context), IActivityRepository { }
public class AutomationRuleRepository(GlideDbContext context) : EfRepositoryBase<AutomationRule, Guid, GlideDbContext>(context), IAutomationRuleRepository { }
public class AiInteractionRepository(GlideDbContext context) : EfRepositoryBase<AiInteraction, Guid, GlideDbContext>(context), IAiInteractionRepository { }
public class SavedReportRepository(GlideDbContext context) : EfRepositoryBase<SavedReport, Guid, GlideDbContext>(context), ISavedReportRepository { }

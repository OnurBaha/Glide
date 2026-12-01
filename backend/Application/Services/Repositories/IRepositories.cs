using Domain.Entities;

namespace Application.Services.Repositories;

public interface IWorkspaceRepository : IAsyncRepository<Workspace, Guid> { }
public interface IWorkspaceMemberRepository : IAsyncRepository<WorkspaceMember, Guid> { }
public interface IWorkspaceSettingRepository : IAsyncRepository<WorkspaceSetting, Guid> { }
public interface IUserRepository : IAsyncRepository<User, Guid> { }
public interface IProjectRepository : IAsyncRepository<Project, Guid> { }
public interface IProjectMemberRepository : IAsyncRepository<ProjectMember, Guid> { }
public interface ICycleRepository : IAsyncRepository<Cycle, Guid> { }
public interface IModuleRepository : IAsyncRepository<Module, Guid> { }
public interface IWorkItemRepository : IAsyncRepository<WorkItem, Guid> { }
public interface ICommentRepository : IAsyncRepository<Comment, Guid> { }
public interface IAttachmentRepository : IAsyncRepository<Attachment, Guid> { }
public interface IDocRepository : IAsyncRepository<Doc, Guid> { }
public interface ICustomerRequestRepository : IAsyncRepository<CustomerRequest, Guid> { }
public interface IActivityRepository : IAsyncRepository<Activity, Guid> { }
public interface IAutomationRuleRepository : IAsyncRepository<AutomationRule, Guid> { }
public interface IAiInteractionRepository : IAsyncRepository<AiInteraction, Guid> { }
public interface ISavedReportRepository : IAsyncRepository<SavedReport, Guid> { }

import { createSelector } from '@reduxjs/toolkit';

const selectRawWorkItems = (state) => state.workItems?.list || [];
const selectRawProjects = (state) => state.projects?.list || [];
const selectActiveRole = (state) => state.auth?.activeRole || 'Guest';
const selectCurrentUser = (state) => state.auth?.currentUser || null;

export const selectFilteredWorkItemsForRole = createSelector(
  [selectRawWorkItems, selectRawProjects, selectActiveRole, selectCurrentUser],
  (workItems, projects, activeRole, currentUser) => {
    return workItems.filter((item) => {
      if (item.deleted || item.archived) return false;
      if (activeRole === 'Guest' && currentUser) {
        const proj = projects.find((p) => p.id === item.projectId);
        return proj && proj.members && proj.members.includes(currentUser.id);
      }
      return true;
    });
  }
);

export const selectWorkItemsStats = createSelector(
  [selectRawWorkItems],
  (workItems) => {
    const total = workItems.length;
    const completed = workItems.filter((w) => w.status === 'done').length;
    const inProgress = workItems.filter((w) => w.status === 'in_progress').length;
    const todo = workItems.filter((w) => w.status === 'todo').length;
    const highPriority = workItems.filter((w) => w.priority === 'HIGH' && w.status !== 'done').length;

    return {
      total,
      completed,
      inProgress,
      todo,
      highPriority,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }
);

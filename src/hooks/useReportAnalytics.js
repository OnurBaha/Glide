import { useMemo } from 'react';

export function useReportAnalytics(projects = [], workItems = [], people = [], cycles = []) {
  const overallStats = useMemo(() => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'active' || p.status === 'In Progress').length;
    const totalTasks = workItems.length;
    const completedTasks = workItems.filter((t) => t.status === 'done' || t.status === 'completed').length;
    const inProgressTasks = workItems.filter((t) => t.status === 'in_progress').length;
    const highPriority = workItems.filter((t) => t.priority === 'HIGH' && t.status !== 'done').length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalProjects,
      activeProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      highPriority,
      completionRate
    };
  }, [projects, workItems]);

  const memberWorkload = useMemo(() => {
    return people.map((person) => {
      const assignedTasks = workItems.filter((t) => t.assigneeId === person.id);
      const total = assignedTasks.length;
      const completed = assignedTasks.filter((t) => t.status === 'done').length;
      const inProgress = assignedTasks.filter((t) => t.status === 'in_progress').length;
      const points = assignedTasks.reduce((sum, t) => sum + (t.points || 1), 0);

      return {
        ...person,
        totalTasks: total,
        completedTasks: completed,
        inProgressTasks: inProgress,
        totalPoints: points,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });
  }, [people, workItems]);

  return {
    overallStats,
    memberWorkload
  };
}

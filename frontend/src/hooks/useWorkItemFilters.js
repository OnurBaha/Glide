import { useState, useMemo } from 'react';
import { isOverdue } from '../utils/dashboardUtils';

export function useWorkItemFilters(workItems = []) {
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cycleFilter, setCycleFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [overdueFilter, setOverdueFilter] = useState(false);
  const [pendingFilter, setPendingFilter] = useState(false);
  const [sortBy, setSortBy] = useState('updated');

  const filteredWorkItems = useMemo(() => {
    return workItems.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = item.title?.toLowerCase().includes(q);
        const descMatch = (item.desc || item.description)?.toLowerCase().includes(q);
        if (!titleMatch && !descMatch) return false;
      }
      if (projectFilter && item.projectId !== projectFilter) return false;
      if (assigneeFilter && item.assigneeId !== assigneeFilter) return false;
      if (priorityFilter && item.priority !== priorityFilter) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (cycleFilter && item.cycleId !== cycleFilter) return false;
      if (moduleFilter && item.moduleId !== moduleFilter) return false;
      if (overdueFilter && (!item.dueDate || !isOverdue(item.dueDate) || item.status === 'done')) return false;
      if (pendingFilter && (item.status === 'done' || item.status === 'completed')) return false;

      return true;
    });
  }, [
    workItems,
    searchQuery,
    projectFilter,
    assigneeFilter,
    priorityFilter,
    statusFilter,
    cycleFilter,
    moduleFilter,
    overdueFilter,
    pendingFilter
  ]);

  return {
    searchQuery,
    setSearchQuery,
    projectFilter,
    setProjectFilter,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    statusFilter,
    setStatusFilter,
    cycleFilter,
    setCycleFilter,
    moduleFilter,
    setModuleFilter,
    overdueFilter,
    setOverdueFilter,
    pendingFilter,
    setPendingFilter,
    sortBy,
    setSortBy,
    filteredWorkItems
  };
}

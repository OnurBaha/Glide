import { useState, useMemo } from 'react';

export function useRequestFilters(requests = [], activeRole, currentUser, people = [], projects = []) {
  const [statusTab, setStatusTab] = useState('all');
  const [tabGroup, setTabGroup] = useState('inbox');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('');

  const getRequestDirection = (req) => {
    if (!currentUser) return 'received';
    const isOwnerOrCreator = req.requester === currentUser.id || req.email === currentUser.email || req.createdBy === currentUser.id;
    return isOwnerOrCreator ? 'sent' : 'received';
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (tabGroup === 'archive' && !req.archived) return false;
      if (tabGroup === 'trash' && !req.deleted) return false;
      if (tabGroup !== 'archive' && tabGroup !== 'trash' && (req.archived || req.deleted)) return false;

      if (statusTab !== 'all' && req.status !== statusTab) return false;
      if (typeFilter !== 'all' && req.type !== typeFilter) return false;
      if (projectFilter && req.projectId !== projectFilter) return false;

      if (tabGroup !== 'archive' && tabGroup !== 'trash') {
        const direction = getRequestDirection(req);
        if (tabGroup === 'inbox' && direction !== 'received') return false;
        if (tabGroup === 'outbox' && direction !== 'sent') return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = req.title?.toLowerCase().includes(q);
        const descMatch = req.description?.toLowerCase().includes(q);
        const requesterNameMatch = req.requesterName?.toLowerCase().includes(q);
        const requesterEmailMatch = req.email?.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !requesterNameMatch && !requesterEmailMatch) return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = a.date ? new Date(a.date) : new Date(0);
      const dateB = b.date ? new Date(b.date) : new Date(0);
      return dateB - dateA;
    });
  }, [requests, statusTab, typeFilter, searchQuery, tabGroup, projectFilter, currentUser]);

  const stats = useMemo(() => {
    const res = { all: 0, pending: 0, approved: 0, declined: 0, converted: 0 };
    requests.forEach((req) => {
      if (req.archived || req.deleted) return;
      if (tabGroup !== 'archive' && tabGroup !== 'trash') {
        const direction = getRequestDirection(req);
        if (tabGroup === 'inbox' && direction !== 'received') return;
        if (tabGroup === 'outbox' && direction !== 'sent') return;
      }
      res.all++;
      if (req.status === 'pending') res.pending++;
      else if (req.status === 'approved' || req.status === 'accepted') res.approved++;
      else if (req.status === 'declined') res.declined++;
      else if (req.status === 'converted') res.converted++;
    });
    return res;
  }, [requests, tabGroup, currentUser]);

  return {
    statusTab,
    setStatusTab,
    tabGroup,
    setTabGroup,
    typeFilter,
    setTypeFilter,
    searchQuery,
    setSearchQuery,
    projectFilter,
    setProjectFilter,
    filteredRequests,
    stats,
    getRequestDirection
  };
}

import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Kanban,
  List,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  CheckSquare
} from 'lucide-react';
  import {
  createWorkItem,
  updateWorkItem,
  deleteWorkItem,
  bulkUpdateStatus,
  bulkDelete,
  addComment,
  fetchWorkItems
} from '../../store/slices/workItemsSlice';
import { reorderWorkflowStates } from '../../store/slices/settingsSlice';

import { priorityWeight, statuses } from '../../utils/workItemUtils';
import { isOverdue } from '../../utils/dashboardUtils';
import WorkItemKanban from '../../components/workitems/WorkItemKanban';
import WorkItemTable from '../../components/workitems/WorkItemTable';
import BulkActionsBar from '../../components/workitems/BulkActionsBar';
import WorkItemModal from '../../components/workitems/WorkItemModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import WorkItemDetailModal from '../../components/workitems/WorkItemDetailModal';

export default function WorkItemsView() {
  const dispatch = useDispatch();

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawWorkItems = useSelector((state) => state.workItems.list);
  const rawProjects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const cycles = useSelector((state) => state.cycles.list);
  const modules = useSelector((state) => state.modules.list);
  const globalLabels = useSelector((state) => state.settings?.labels || []);
  const settingsStates = useSelector((state) => state.settings?.states || []);
  
  const kanbanColumns = (settingsStates.length > 0 ? settingsStates : statuses).filter(col => col.id !== 'backlog');

  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null, type: 'danger' });
  const [detailItemId, setDetailItemId] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (p.archived) return false;
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const workItems = useMemo(() => {
    return rawWorkItems.filter(t => {
      const hasProjAccess = projects.some(p => p.id === t.projectId);
      if (!hasProjAccess) return false;

      if (activeRole === 'Admin' || activeRole === 'Project Manager') return true;
      if (activeRole === 'Member') {
        return t.assigneeId === currentUser?.id;
      }
      if (activeRole === 'Guest') return true; 
      return true;
    });
  }, [rawWorkItems, projects, activeRole, currentUser]);

  const activeDetailItem = useMemo(() => {
    return workItems.find(t => t.id === detailItemId) || null;
  }, [workItems, detailItemId]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState('kanban'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cycleFilter, setCycleFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [overdueFilter, setOverdueFilter] = useState(false);

  const [sortBy, setSortBy] = useState('dueDate'); 
  const [sortOrder, setSortOrder] = useState('asc'); 

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const [draggedOverColumn, setDraggedOverColumn] = useState(null);

  const handleColumnReorder = (newColumns) => {
    dispatch(reorderWorkflowStates(newColumns));
  };

  const [editWorkItem, setEditWorkItem] = useState({
    id: '',
    title: '',
    desc: '',
    projectId: '',
    assigneeId: '',
    cycleId: '',
    moduleId: '',
    priority: 'MEDIUM',
    status: 'todo',
    dueDate: '',
    tags: []
  });

  const [newWorkItem, setNewWorkItem] = useState({
    title: '',
    desc: '',
    projectId: projects[0]?.id || '',
    assigneeId: people[0]?.id || '',
    cycleId: '',
    moduleId: '',
    priority: 'MEDIUM',
    dueDate: '',
    tags: []
  });

  useEffect(() => {
    dispatch(fetchWorkItems());
  }, [dispatch]);

  useEffect(() => {
    if (activeRole === 'Member') {
      setNewWorkItem(prev => ({ ...prev, assigneeId: currentUser?.id || '' }));
    } else {
      setNewWorkItem(prev => ({ ...prev, assigneeId: people[0]?.id || '' }));
    }
  }, [activeRole, currentUser, people]);

  useEffect(() => {
    if (projects.length > 0) {
      setNewWorkItem(prev => ({ ...prev, projectId: projects[0].id }));
    }
  }, [projects]);

  const createParam = searchParams.get('create');
  const idParam = searchParams.get('id');

  useEffect(() => {
    if (createParam === 'true') {
      setIsCreateModalOpen(true);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }

    if (idParam) {
      setDetailItemId(idParam);
      setIsDetailModalOpen(true);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('id');
        return next;
      }, { replace: true });
    }

    const filterParam = searchParams.get('filter');
    if (filterParam === 'overdue') {
      setOverdueFilter(true);
    } else if (filterParam === 'mine') {
      setAssigneeFilter(currentUser?.id || '');
      setIsFiltersOpen(true);
    } else {
      setOverdueFilter(false);
    }

    const priorityParam = searchParams.get('priority');
    if (priorityParam) {
      setPriorityFilter(priorityParam);
      setIsFiltersOpen(true);
    }

    const statusParam = searchParams.get('status');
    if (statusParam) {
      setStatusFilter(statusParam);
      setIsFiltersOpen(true);
    }

    const assigneeParam = searchParams.get('assignee');
    if (assigneeParam) {
      setAssigneeFilter(assigneeParam);
      setIsFiltersOpen(true);
    }

    const projectParam = searchParams.get('project');
    if (projectParam) {
      setProjectFilter(projectParam);
      setIsFiltersOpen(true);
    }
  }, [searchParams]);

  const filteredItems = workItems.filter((item) => {
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const titleMatch = item.title.toLowerCase().includes(q);
      const descMatch = item.desc && item.desc.toLowerCase().includes(q);
      const tagMatch = item.tags && item.tags.some(tag => tag.toLowerCase().includes(q));
      if (!titleMatch && !descMatch && !tagMatch) return false;
    }

    if (projectFilter && item.projectId !== projectFilter) return false;
    if (assigneeFilter && item.assigneeId !== assigneeFilter) return false;
    if (priorityFilter && item.priority !== priorityFilter) return false;
    if (statusFilter && item.status !== statusFilter) return false;
    if (cycleFilter && item.cycleId !== cycleFilter) return false;
    if (moduleFilter && item.moduleId !== moduleFilter) return false;

    if (overdueFilter && !isOverdue(item.dueDate, item.status)) {
      return false;
    }

    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    let comparison = 0;

    if (sortBy === 'priority') {
      const weightA = priorityWeight[a.priority] || 0;
      const weightB = priorityWeight[b.priority] || 0;
      comparison = weightA - weightB;
    } else if (sortBy === 'dueDate') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      comparison = a.dueDate.localeCompare(b.dueDate);
    } else if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'project') {
      const projA = projects.find(p => p.id === a.projectId)?.name || '';
      const projB = projects.find(p => p.id === b.projectId)?.name || '';
      comparison = projA.localeCompare(projB);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSortToggle = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragEnd = () => {
    setDraggedOverColumn(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e, colId) => {
    e.preventDefault();
    setDraggedOverColumn(colId);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id) {
      handleStatusChange(id, colId);
    }
    setDraggedOverColumn(null);
  };

  const handleStatusChange = (id, newStatus) => {
    dispatch(updateWorkItem({ id, status: newStatus }));
  };

  const handleAssigneeChange = (id, newAssigneeId) => {
    dispatch(updateWorkItem({ id, assigneeId: newAssigneeId || null }));
  };

  const handleDueDateChange = (id, newDueDate) => {
    dispatch(updateWorkItem({ id, dueDate: newDueDate || null }));
  };

  const handleItemClick = (item) => {
    setDetailItemId(item.id);
    setIsDetailModalOpen(true);
  };

  const handleAddComment = (taskId, text) => {
    dispatch(addComment({
      taskId,
      userId: currentUser?.id || 'u-unknown',
      userName: currentUser?.name || 'Anonim',
      avatar: currentUser?.avatar || '',
      text
    }));
  };

  const handleSelectItem = (id) => {
    setSelectedItemIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedItemIds.length === sortedItems.length) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(sortedItems.map(item => item.id));
    }
  };

  const handleBulkStatusChange = (newStatus) => {
    if (selectedItemIds.length === 0) return;
    dispatch(bulkUpdateStatus({ ids: selectedItemIds, status: newStatus }));
    setSelectedItemIds([]);
  };

  const handleBulkDelete = () => {
    if (selectedItemIds.length === 0) return;
    setConfirmModal({
      isOpen: true,
      title: 'Toplu Silme İşlemini Onayla',
      message: `Seçilen ${selectedItemIds.length} iş öğesini kalıcı olarak silmek istediğinize emin misiniz?`,
      type: 'danger',
      onConfirm: () => {
        dispatch(bulkDelete({ ids: selectedItemIds }));
        setSelectedItemIds([]);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleDeleteItem = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'İş Öğesini Sil',
      message: 'Bu iş öğesini silmek istediğinize emin misiniz?',
      type: 'danger',
      onConfirm: () => {
        dispatch(deleteWorkItem(id));
        setSelectedItemIds(prev => prev.filter(x => x !== id));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setEditWorkItem({
      id: item.id,
      title: item.title,
      desc: item.desc || '',
      projectId: item.projectId,
      assigneeId: item.assigneeId || '',
      cycleId: item.cycleId || '',
      moduleId: item.moduleId || '',
      priority: item.priority || 'MEDIUM',
      status: item.status || 'todo',
      dueDate: item.dueDate || '',
      tags: item.tags || []
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editWorkItem.title.trim()) return;

    await dispatch(updateWorkItem({
      ...editWorkItem,
      cycleId: editWorkItem.cycleId || null,
      moduleId: editWorkItem.moduleId || null,
      assigneeId: editWorkItem.assigneeId || null
    }));

    setIsEditModalOpen(false);
    setEditingItem(null);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newWorkItem.title.trim() || !newWorkItem.projectId || !newWorkItem.dueDate) return;

    await dispatch(createWorkItem({
      title: newWorkItem.title,
      desc: newWorkItem.desc,
      projectId: newWorkItem.projectId,
      assigneeId: newWorkItem.assigneeId || null,
      cycleId: newWorkItem.cycleId || null,
      moduleId: newWorkItem.moduleId || null,
      priority: newWorkItem.priority,
      status: 'todo',
      dueDate: newWorkItem.dueDate,
      tags: newWorkItem.tags,
      creatorId: currentUser?.id || 'u-unknown'
    }));

    setNewWorkItem({
      title: '',
      desc: '',
      projectId: projects[0]?.id || '',
      assigneeId: activeRole === 'Member' ? currentUser?.id || '' : people[0]?.id || '',
      cycleId: '',
      moduleId: '',
      priority: 'MEDIUM',
      dueDate: '',
      tags: []
    });
    setIsCreateModalOpen(false);
  };

  const handleClearFilters = () => {
    setProjectFilter('');
    setAssigneeFilter('');
    setStatusFilter('');
    setPriorityFilter('');
    setCycleFilter('');
    setModuleFilter('');
    setSearchQuery('');
    setOverdueFilter(false);
    setSearchParams({});
  };

  return (
    <div className="glide-projects-container pb-12">
      <div className="glide-view-header">
        <div>
          <h2 className="glide-title">
            <CheckSquare className="text-sky-500" size={26} />
            <span>İş Öğeleri</span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">Çalışma alanındaki tüm aktif işleri planlayın ve izleyin.</p>
        </div>

        {activeRole === 'Guest' ? (
          <Link
            to="/talepler"
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-full shadow-lg hover:scale-105 transition-all text-decoration-none"
          >
            <Plus size={15} />
            <span>Yeni Talep Gönder</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer border-none"
          >
            <Plus size={15} />
            <span>İş Öğesi Oluştur</span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3.5 bg-white/60 dark:bg-slate-800/60 border border-white/10 dark:border-slate-700/50 p-4 rounded-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="İş öğesi başlığı veya etiket ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-xl outline-none focus:border-sky-500 transition-all text-slate-700 dark:text-slate-200 font-medium shadow-inner"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            
            {/* View Mode Toggle Pill (Kanban / Liste) */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
                  viewMode === 'kanban'
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Pano Görünümü"
              >
                <Kanban size={14} />
                <span>Pano</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Liste Görünümü"
              >
                <List size={14} />
                <span>Liste</span>
              </button>
            </div>

            <button
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${isFiltersOpen ? 'bg-brand-teal/5 border-brand-teal text-brand-teal' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
            >
              <Filter size={13} />
              Gelişmiş Filtreler
            </button>

            {(projectFilter || assigneeFilter || priorityFilter || statusFilter || cycleFilter || moduleFilter || searchQuery || overdueFilter) && (
              <button
                onClick={handleClearFilters}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-transparent"
              >
                Temizle
              </button>
            )}
          </div>
        </div>

        {isFiltersOpen && (
          <div className="grid grid-cols-2 md:grid-cols-7 gap-3 pt-3 border-t border-slate-100">
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Proje</label>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Projeler</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Atanan</label>
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Herkes</option>
                {people.filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Durum</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Durumlar</option>
                {statuses.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Öncelik</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Seviyeler</option>
                <option value="HIGH">Yüksek</option>
                <option value="MEDIUM">Orta</option>
                <option value="LOW">Düşük</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Döngü / Sprint</label>
              <select
                value={cycleFilter}
                onChange={(e) => setCycleFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Döngüler</option>
                {cycles
                  .filter((c) => !projectFilter || c.projectId === projectFilter)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Modül / Epic</label>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Modüller</option>
                {modules
                  .filter((m) => !projectFilter || m.projectId === projectFilter)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Teslim Süresi</label>
              <select
                value={overdueFilter ? 'overdue' : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'overdue') {
                    setOverdueFilter(true);
                    setSearchParams({ filter: 'overdue' });
                  } else {
                    setOverdueFilter(false);
                    const newParams = Object.fromEntries(searchParams);
                    delete newParams.filter;
                    setSearchParams(newParams);
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200/85 p-2 rounded-xl text-xs text-slate-600 outline-none"
              >
                <option value="">Tüm Zamanlar</option>
                <option value="overdue">Süresi Geçenler</option>
              </select>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100 flex-wrap">
          <span className="flex items-center gap-1 font-semibold text-slate-400">
            <ArrowUpDown size={12} /> Sırala:
          </span>
          <button
            onClick={() => handleSortToggle('priority')}
            className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${sortBy === 'priority' ? 'bg-slate-100 border-slate-300 text-brand-teal' : 'bg-transparent border-transparent hover:bg-slate-50'
              }`}
          >
            Öncelik {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSortToggle('dueDate')}
            className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${sortBy === 'dueDate' ? 'bg-slate-100 border-slate-300 text-brand-teal' : 'bg-transparent border-transparent hover:bg-slate-50'
              }`}
          >
            Bitiş Tarihi {sortBy === 'dueDate' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSortToggle('title')}
            className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${sortBy === 'title' ? 'bg-slate-100 border-slate-300 text-brand-teal' : 'bg-transparent border-transparent hover:bg-slate-50'
              }`}
          >
            Başlık {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSortToggle('project')}
            className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${sortBy === 'project' ? 'bg-slate-100 border-slate-300 text-brand-teal' : 'bg-transparent border-transparent hover:bg-slate-50'
              }`}
          >
            Proje {sortBy === 'project' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="mt-8">
          <WorkItemKanban
            kanbanColumns={kanbanColumns}
            sortedItems={sortedItems}
            projects={projects}
            people={people}
            selectedItemIds={selectedItemIds}
            activeRole={activeRole}
            currentUser={currentUser}
            draggedOverColumn={draggedOverColumn}
            onSelectItem={handleSelectItem}
            onStatusChange={handleStatusChange}
            onAssigneeChange={handleAssigneeChange}
            onEditClick={handleEditClick}
            onDeleteItem={handleDeleteItem}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDrop={handleDrop}
            onCardClick={handleItemClick}
            onDueDateChange={handleDueDateChange}
            onColumnReorder={handleColumnReorder}
          />
        </div>
      ) : (
        <WorkItemTable
          kanbanColumns={kanbanColumns}
          sortedItems={sortedItems}
          projects={projects}
          people={people}
          selectedItemIds={selectedItemIds}
          activeRole={activeRole}
          currentUser={currentUser}
          onSelectAll={handleSelectAll}
          onSelectItem={handleSelectItem}
          onStatusChange={handleStatusChange}
          onAssigneeChange={handleAssigneeChange}
          onEditClick={handleEditClick}
          onDeleteItem={handleDeleteItem}
          onRowClick={handleItemClick}
        />
      )}

      <BulkActionsBar
        selectedItemIds={selectedItemIds}
        activeRole={activeRole}
        onBulkStatusChange={handleBulkStatusChange}
        onBulkDelete={handleBulkDelete}
        onClearSelection={() => setSelectedItemIds([])}
      />

      <WorkItemModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        workItemData={newWorkItem}
        setWorkItemData={setNewWorkItem}
        mode="create"
        projects={projects}
        people={people}
        cycles={cycles}
        modules={modules}
        activeRole={activeRole}
        globalLabels={globalLabels}
      />

      <WorkItemModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleEditSubmit}
        workItemData={editWorkItem}
        setWorkItemData={setEditWorkItem}
        mode="edit"
        projects={projects}
        people={people}
        cycles={cycles}
        modules={modules}
        activeRole={activeRole}
        globalLabels={globalLabels}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      <WorkItemDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setDetailItemId(null);
        }}
        item={activeDetailItem}
        projects={projects}
        people={people}
        cycles={cycles}
        modules={modules}
        currentUser={currentUser}
        onAddComment={handleAddComment}
      />
    </div>
  );
}

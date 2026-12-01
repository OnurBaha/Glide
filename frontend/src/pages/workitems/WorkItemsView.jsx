import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Kanban, List, Plus, Search, Filter, X } from 'lucide-react';
import {
  createWorkItem,
  updateWorkItem,
  deleteWorkItem,
  bulkUpdateStatus,
  bulkDelete,
  addComment,
  fetchWorkItems
} from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchModules } from '../../store/slices/modulesSlice';
import { selectFilteredWorkItemsForRole } from '../../store/selectors/workItemSelectors';
import { useWorkItemFilters } from '../../hooks/useWorkItemFilters';
import { useModal } from '../../hooks/useModal';
import { useConfirmModal } from '../../hooks/useConfirmModal';
import { statuses as defaultStatuses } from '../../utils/workItemUtils';
import WorkItemKanban from '../../components/workitems/WorkItemKanban';
import WorkItemTable from '../../components/workitems/WorkItemTable';
import BulkActionsBar from '../../components/workitems/BulkActionsBar';
import WorkItemModal from '../../components/workitems/WorkItemModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import WorkItemDetailModal from '../../components/workitems/WorkItemDetailModal';

export default function WorkItemsView() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    dispatch(fetchWorkItems());
    dispatch(fetchProjects());
    dispatch(fetchPeople());
    dispatch(fetchCycles());
    dispatch(fetchModules());
  }, [dispatch]);

  const settingsStates = useSelector((state) => state.settings?.states || []);
  const kanbanColumns = settingsStates.length > 0 ? settingsStates : defaultStatuses;
  const projects = useSelector((state) => state.projects?.list || []);
  const people = useSelector((state) => state.people?.list || []);

  const roleWorkItems = useSelector(selectFilteredWorkItemsForRole);

  const [viewMode, setViewMode] = useState('kanban');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);

  const createModal = useModal();
  const detailModal = useModal();
  const editModal = useModal();
  const { confirmState, confirmAction, closeConfirm, handleConfirm } = useConfirmModal();

  const emptyWorkItemForm = {
    title: '',
    desc: '',
    projectId: projects[0]?.id || '',
    assigneeId: '',
    cycleId: '',
    moduleId: '',
    priority: 'MEDIUM',
    status: 'todo',
    dueDate: '',
    tagsString: ''
  };
  const [createForm, setCreateForm] = useState(emptyWorkItemForm);
  const [editForm, setEditForm] = useState(emptyWorkItemForm);

  const openCreateModalWithDefaults = () => {
    setCreateForm({ ...emptyWorkItemForm, projectId: projects[0]?.id || '' });
    createModal.openModal();
  };

  const openEditModalWithItem = (item) => {
    setEditForm({
      id: item.id,
      title: item.title || '',
      desc: item.desc || '',
      projectId: item.projectId || projects[0]?.id || '',
      assigneeId: item.assigneeId || '',
      cycleId: item.cycleId || '',
      moduleId: item.moduleId || '',
      priority: item.priority || 'MEDIUM',
      status: item.status || 'todo',
      dueDate: item.dueDate || '',
      tagsString: Array.isArray(item.tags) ? item.tags.join(', ') : ''
    });
    editModal.openModal(item);
  };

  const currentUser = useSelector((state) => state.auth.currentUser);
  const filters = useWorkItemFilters(roleWorkItems);

  useEffect(() => {
    const createParam = searchParams.get('create');
    const idParam = searchParams.get('id');
    const filterParam = searchParams.get('filter');
    const priorityParam = searchParams.get('priority');

    if (filterParam === 'mine' && currentUser?.id) {
      filters.setAssigneeFilter(currentUser.id);
      filters.setOverdueFilter(false);
      filters.setPendingFilter(false);
    } else if (filterParam === 'overdue') {
      filters.setOverdueFilter(true);
      filters.setPendingFilter(false);
      filters.setAssigneeFilter('');
    } else if (filterParam === 'pending') {
      filters.setPendingFilter(true);
      filters.setOverdueFilter(false);
      filters.setAssigneeFilter('');
    } else if (!filterParam) {
      filters.setOverdueFilter(false);
      filters.setPendingFilter(false);
      filters.setAssigneeFilter('');
    }

    if (priorityParam) {
      filters.setPriorityFilter(priorityParam.toUpperCase());
    } else {
      filters.setPriorityFilter('');
    }

    if (createParam === 'true') {
      openCreateModalWithDefaults();
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }

    if (idParam) {
      detailModal.openModal(idParam);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('id');
        return next;
      }, { replace: true });
    }
  }, [searchParams, currentUser?.id]);

  const activeFilterCount = [
    filters.projectFilter,
    filters.assigneeFilter,
    filters.priorityFilter,
    filters.statusFilter,
    filters.overdueFilter ? 'overdue' : '',
    filters.pendingFilter ? 'pending' : ''
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    filters.setSearchQuery('');
    filters.setProjectFilter('');
    filters.setAssigneeFilter('');
    filters.setPriorityFilter('');
    filters.setStatusFilter('');
    filters.setOverdueFilter(false);
    filters.setPendingFilter(false);
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filters.filteredWorkItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filters.filteredWorkItems.map((item) => item.id));
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkStatusChange = (status) => {
    dispatch(bulkUpdateStatus({ ids: selectedIds, status }));
    setSelectedIds([]);
  };

  const handleBulkDeleteSubmit = () => {
    confirmAction({
      title: 'Toplu Silme',
      message: `${selectedIds.length} görevi silmek istediğinize emin misiniz?`,
      onConfirm: () => {
        dispatch(bulkDelete(selectedIds));
        setSelectedIds([]);
      }
    });
  };

  // Drag & Drop handlers for Kanban
  const handleDragStart = (e, itemId) => {
    setDraggedItemId(itemId);
    e.dataTransfer.setData('workItemId', itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDraggedOverColumn(null);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedOverColumn !== colId) {
      setDraggedOverColumn(colId);
    }
  };

  const handleDragEnter = (e, colId) => {
    setDraggedOverColumn(colId);
  };

  const handleDrop = (e, targetColId) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('workItemId') || draggedItemId;
    setDraggedOverColumn(null);
    setDraggedItemId(null);
    if (!itemId) return;

    const item = roleWorkItems.find((w) => w.id === itemId);
    if (item && item.status !== targetColId) {
      dispatch(updateWorkItem({ ...item, status: targetColId }));
    }
  };

  const handleStatusChange = (itemId, newStatus) => {
    const item = roleWorkItems.find((w) => w.id === itemId);
    if (item && item.status !== newStatus) {
      dispatch(updateWorkItem({ ...item, status: newStatus }));
    }
  };

  const handleAssigneeChange = (itemId, newAssigneeId) => {
    const item = roleWorkItems.find((w) => w.id === itemId);
    if (item) {
      dispatch(updateWorkItem({ ...item, assigneeId: newAssigneeId || null }));
    }
  };

  const handleDeleteItem = (id) => {
    confirmAction({
      title: 'Görevi Sil',
      message: 'Bu görevi silmek istediğinizden emin misiniz?',
      onConfirm: () => dispatch(deleteWorkItem(id))
    });
  };

  const detailItem = roleWorkItems.find((w) => w.id === detailModal.data);

  return (
    <div className="space-y-5 text-left">
      {/* Clean Flat Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              İş Öğeleri
            </h1>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500 tabular-nums">
              {filters.filteredWorkItems.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Görevleri sürükleyip bırakarak durumlarını güncelleyin veya liste halinde yönetin.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex bg-slate-100/90 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer border-0 ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Kanban size={14} />
              <span>Pano</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer border-0 ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List size={14} />
              <span>Liste</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModalWithDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0"
          >
            <Plus size={14} />
            <span>Yeni Görev</span>
          </button>
        </div>
      </div>

      {/* Inline Search & Filter Strip (no heavy card wrapper) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => filters.setSearchQuery(e.target.value)}
              placeholder="Görev ara..."
              className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 bg-transparent border-0 cursor-pointer"
              >
                <X size={13} />
                <span>Temizle</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isFiltersOpen || activeFilterCount > 0
                  ? 'bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30'
                  : 'bg-white dark:bg-[#11141c] border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <Filter size={13} />
              <span>Filtreler</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px] font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {isFiltersOpen && (
          <div className="flex flex-wrap items-center gap-2.5 py-3 px-3.5 rounded-lg bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/70 dark:border-slate-800/80">
            <select
              value={filters.projectFilter}
              onChange={(e) => filters.setProjectFilter(e.target.value)}
              className="text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="">Tüm Projeler</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={filters.assigneeFilter}
              onChange={(e) => filters.setAssigneeFilter(e.target.value)}
              className="text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="">Tüm Kişiler</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={filters.priorityFilter}
              onChange={(e) => filters.setPriorityFilter(e.target.value)}
              className="text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="">Tüm Öncelikler</option>
              <option value="HIGH">Yüksek</option>
              <option value="MEDIUM">Orta</option>
              <option value="LOW">Düşük</option>
            </select>

            <select
              value={filters.statusFilter}
              onChange={(e) => filters.setStatusFilter(e.target.value)}
              className="text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 rounded-md px-2.5 py-1.5 text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="">Tüm Durumlar</option>
              {kanbanColumns.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={filters.overdueFilter}
                onChange={(e) => filters.setOverdueFilter(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Sadece gecikenler</span>
            </label>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <BulkActionsBar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          onStatusChange={handleBulkStatusChange}
          onDelete={handleBulkDeleteSubmit}
        />
      )}

      {/* Main View Area */}
      {viewMode === 'kanban' ? (
        <WorkItemKanban
          workItems={filters.filteredWorkItems}
          kanbanColumns={kanbanColumns}
          selectedItemIds={selectedIds}
          draggedOverColumn={draggedOverColumn}
          onSelectItem={handleSelectOne}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDrop={handleDrop}
          onCardClick={(item) => detailModal.openModal(item.id)}
          onEditClick={openEditModalWithItem}
          onDeleteItem={handleDeleteItem}
        />
      ) : (
        <WorkItemTable
          sortedItems={filters.filteredWorkItems}
          selectedItemIds={selectedIds}
          kanbanColumns={kanbanColumns}
          onSelectAll={handleSelectAll}
          onSelectItem={handleSelectOne}
          onStatusChange={handleStatusChange}
          onAssigneeChange={handleAssigneeChange}
          onRowClick={(item) => detailModal.openModal(item.id)}
          onEditClick={openEditModalWithItem}
          onDeleteItem={handleDeleteItem}
        />
      )}

      {/* Modals */}
      {createModal.isOpen && (
        <WorkItemModal
          isOpen={createModal.isOpen}
          mode="create"
          workItemData={createForm}
          setWorkItemData={setCreateForm}
          onClose={createModal.closeModal}
          onSubmit={(e) => {
            e.preventDefault();
            if (!createForm.title.trim()) return;
            const tags = (createForm.tagsString || '').split(',').map((t) => t.trim()).filter(Boolean);
            dispatch(createWorkItem({
              ...createForm,
              projectId: createForm.projectId || projects[0]?.id,
              assigneeId: createForm.assigneeId || null,
              cycleId: createForm.cycleId || null,
              moduleId: createForm.moduleId || null,
              dueDate: createForm.dueDate || null,
              tags
            }));
            createModal.closeModal();
          }}
        />
      )}

      {editModal.isOpen && editModal.data && (
        <WorkItemModal
          isOpen={editModal.isOpen}
          mode="edit"
          workItemData={editForm}
          setWorkItemData={setEditForm}
          onClose={editModal.closeModal}
          onSubmit={(e) => {
            e.preventDefault();
            if (!editForm.title.trim()) return;
            const tags = (editForm.tagsString || '').split(',').map((t) => t.trim()).filter(Boolean);
            dispatch(updateWorkItem({
              ...editForm,
              assigneeId: editForm.assigneeId || null,
              cycleId: editForm.cycleId || null,
              moduleId: editForm.moduleId || null,
              dueDate: editForm.dueDate || null,
              tags
            }));
            editModal.closeModal();
          }}
        />
      )}

      {detailModal.isOpen && detailItem && (
        <WorkItemDetailModal
          isOpen={detailModal.isOpen}
          item={detailItem}
          statuses={kanbanColumns}
          onClose={detailModal.closeModal}
          onAddComment={(taskId, text) => dispatch(addComment({
            taskId,
            userId: currentUser?.id || 'u-unknown',
            userName: currentUser?.name || 'Kullanıcı',
            avatar: currentUser?.avatar || '',
            text
          }))}
        />
      )}

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        type={confirmState.type}
        onConfirm={handleConfirm}
        onClose={closeConfirm}
      />
    </div>
  );
}

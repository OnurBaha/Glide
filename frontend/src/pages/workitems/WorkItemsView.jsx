import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Kanban, List, Plus, Search, Filter } from 'lucide-react';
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
  const kanbanColumns = settingsStates.length > 0 ? settingsStates : undefined;

  const roleWorkItems = useSelector(selectFilteredWorkItemsForRole);

  const [viewMode, setViewMode] = useState('kanban');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const createModal = useModal();
  const detailModal = useModal();
  const editModal = useModal();
  const { confirmState, confirmAction, closeConfirm, handleConfirm } = useConfirmModal();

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
    } else if (filterParam === 'overdue') {
      filters.setOverdueFilter(true);
      filters.setAssigneeFilter('');
    } else if (!filterParam) {
      filters.setOverdueFilter(false);
      filters.setAssigneeFilter('');
    }

    if (priorityParam) {
      filters.setPriorityFilter(priorityParam.toUpperCase());
    } else {
      filters.setPriorityFilter('');
    }

    if (createParam === 'true') {
      createModal.openModal();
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

  const detailItem = roleWorkItems.find((w) => w.id === detailModal.data);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            İş Öğeleri
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Projelere ait tüm görevleri Kanban panosunda veya liste halinde yönetin
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-4 h-4" />
              Pano
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" />
              Liste
            </button>
          </div>

          <button
            onClick={() => createModal.openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            Yeni Görev
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-[#0c101d] p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => filters.setSearchQuery(e.target.value)}
            placeholder="Görev adı veya açıklama ile ara..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className={`flex items-center justify-center gap-2 px-3 py-2 border rounded-xl text-xs font-semibold transition-colors ${
            isFiltersOpen
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 border-indigo-200 dark:border-indigo-800'
              : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
          }`}
        >
          <Filter className="w-4 h-4" />
          Filtreler
        </button>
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
          onCardClick={(item) => detailModal.openModal(item.id)}
          onEditItem={(item) => editModal.openModal(item)}
          onDeleteItem={(id) => {
            confirmAction({
              title: 'Görevi Sil',
              message: 'Bu görevi silmek istediğinizden emin misiniz?',
              onConfirm: () => dispatch(deleteWorkItem(id))
            });
          }}
        />
      ) : (
        <WorkItemTable
          workItems={filters.filteredWorkItems}
          selectedIds={selectedIds}
          onSelectAll={handleSelectAll}
          onSelectOne={handleSelectOne}
          onRowClick={(item) => detailModal.openModal(item.id)}
        />
      )}

      {/* Modals */}
      {createModal.isOpen && (
        <WorkItemModal
          isOpen={createModal.isOpen}
          onClose={createModal.closeModal}
          onSubmit={(data) => {
            dispatch(createWorkItem(data));
            createModal.closeModal();
          }}
        />
      )}

      {editModal.isOpen && editModal.data && (
        <WorkItemModal
          isOpen={editModal.isOpen}
          initialData={editModal.data}
          onClose={editModal.closeModal}
          onSubmit={(data) => {
            dispatch(updateWorkItem(data));
            editModal.closeModal();
          }}
        />
      )}

      {detailModal.isOpen && detailItem && (
        <WorkItemDetailModal
          isOpen={detailModal.isOpen}
          workItem={detailItem}
          onClose={detailModal.closeModal}
          onUpdate={(data) => dispatch(updateWorkItem(data))}
          onDelete={(id) => {
            dispatch(deleteWorkItem(id));
            detailModal.closeModal();
          }}
          onAddComment={(comment) => dispatch(addComment({ workItemId: detailItem.id, comment }))}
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
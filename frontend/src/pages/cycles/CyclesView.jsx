import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AlertCircle, Repeat } from 'lucide-react';
import { createCycle, fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import {
  fetchWorkItems,
  updateWorkItem,
  bulkUpdateStatus,
  bulkDelete,
  addComment
} from '../../store/slices/workItemsSlice';
import CycleSelector from '../../components/cycles/CycleSelector';
import CycleMetrics from '../../components/cycles/CycleMetrics';
import CycleBoard from '../../components/cycles/CycleBoard';
import CycleBurndown from '../../components/cycles/CycleBurndown';
import CycleBacklog from '../../components/cycles/CycleBacklog';
import CreateCycleModal from '../../components/cycles/CreateCycleModal';
import WorkItemModal from '../../components/workitems/WorkItemModal';
import WorkItemDetailModal from '../../components/workitems/WorkItemDetailModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import BulkActionsBar from '../../components/workitems/BulkActionsBar';
import { isOverdue } from '../../utils/dashboardUtils';
import { getStatusesWithColors } from '../../utils/cycleUtils';
import { useCycleActions } from '../../hooks/useCycleActions';

export default function CyclesView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCycles());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchPeople());
  }, [dispatch]);

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawWorkItems = useSelector((state) => state.workItems?.list || []);
  const rawProjects = useSelector((state) => state.projects?.list || []);
  const people = useSelector((state) => state.people?.list || []);
  const rawCycles = useSelector((state) => state.cycles?.list || []);
  const rawModules = useSelector((state) => state.modules?.list || []);
  const globalLabels = useSelector((state) => state.settings?.labels || []);
  const workflowStates = useSelector((state) => state.settings?.states || []);

  const statuses = useMemo(() => getStatusesWithColors(workflowStates), [workflowStates]);

  const projects = useMemo(() => {
    return rawProjects.filter((p) => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const cycles = useMemo(() => {
    return rawCycles.filter((c) => projects.some((p) => p.id === c.projectId));
  }, [rawCycles, projects]);

  const workItems = useMemo(() => {
    return rawWorkItems.filter((t) => projects.some((p) => p.id === t.projectId));
  }, [rawWorkItems, projects]);

  const modules = useMemo(() => {
    return rawModules.filter((m) => projects.some((p) => p.id === m.projectId));
  }, [rawModules, projects]);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [selectedCycleId, setSelectedCycleId] = useState('');
  const [backlogSearchQuery, setBacklogSearchQuery] = useState('');

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (location.state?.projectId) {
      setSelectedProjectId(location.state.projectId);
    }
  }, [location.state]);

  const createParam = searchParams.get('create');
  const idParam = searchParams.get('id');
  const projectParam = searchParams.get('project');

  useEffect(() => {
    if (projectParam) {
      setSelectedProjectId(projectParam);
    }
    if (createParam === 'true') {
      setIsModalOpen(true);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }
    if (idParam) {
      setSelectedCycleId(idParam);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('id');
        return next;
      }, { replace: true });
    }
  }, [createParam, idParam, projectParam, setSearchParams]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);
  const [shouldSelectLatest, setShouldSelectLatest] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [activeCycleTab, setActiveCycleTab] = useState('board');

  const handleSelectItem = (id) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailItemId, setDetailItemId] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
    type: 'danger',
    confirmText: ''
  });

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
    tagsString: ''
  });

  const projectCycles = useMemo(() => {
    return cycles.filter((c) => c.projectId === selectedProjectId);
  }, [cycles, selectedProjectId]);

  useEffect(() => {
    if (shouldSelectLatest) {
      if (projectCycles.length > 0) {
        const sorted = [...projectCycles].sort((a, b) => b.id.localeCompare(a.id));
        setSelectedCycleId(sorted[0].id);
      }
      setShouldSelectLatest(false);
      return;
    }

    const exists = projectCycles.some((c) => c.id === selectedCycleId);
    if (!exists) {
      const active = projectCycles.find((c) => c.status === 'active');
      setSelectedCycleId(active ? active.id : projectCycles[0]?.id || '');
    }
  }, [selectedProjectId, cycles, shouldSelectLatest, projectCycles, selectedCycleId]);

  const handleProjectChange = (e) => {
    setSelectedProjectId(e.target.value);
  };

  const handleCreateCycleSubmit = (cycleData) => {
    if (!cycleData.name.trim()) return;
    dispatch(createCycle({
      projectId: selectedProjectId,
      name: cycleData.name,
      startDate: cycleData.startDate,
      endDate: cycleData.endDate,
      targetPoints: cycleData.targetPoints
    }));
    setIsModalOpen(false);
    setShouldSelectLatest(true);
  };

  const {
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDrop,
    handleAddTaskToCycle,
    handleStartCycle,
    handleCompleteCycle,
    handleCyclePointsChange,
    handleRemoveFromCycle,
    handleDeleteCycle,
    hasActiveSprint,
    activeSprintObj
  } = useCycleActions({
    dispatch,
    selectedCycleId,
    projectCycles,
    workItems,
    setConfirmModal,
    setDraggedOverColumn
  });

  const selectedCycle = cycles.find((c) => c.id === selectedCycleId);

  const cycleWorkItems = workItems.filter(
    (item) => item.cycleId === selectedCycleId && item.projectId === selectedProjectId
  );

  const backlogWorkItems = workItems.filter(
    (item) => item.projectId === selectedProjectId && (!item.cycleId || item.cycleId === '')
  );

  const filteredBacklogItems = backlogWorkItems.filter((item) => {
    if (!backlogSearchQuery.trim()) return true;
    const q = backlogSearchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      (item.desc && item.desc.toLowerCase().includes(q))
    );
  });

  const totalTasks = cycleWorkItems.length;
  const completedTasks = cycleWorkItems.filter((item) => item.status === 'done').length;
  const remainingTasks = totalTasks - completedTasks;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const overdueTasks = cycleWorkItems.filter((item) => isOverdue(item.dueDate, item.status)).length;

  const handleStatusChange = (id, newStatus) => dispatch(updateWorkItem({ id, status: newStatus }));
  const handleAssigneeChange = (id, newAssigneeId) => dispatch(updateWorkItem({ id, assigneeId: newAssigneeId || null }));
  const handleDueDateChange = (id, newDueDate) => dispatch(updateWorkItem({ id, dueDate: newDueDate || null }));
  const handleItemClick = (item) => {
    setDetailItemId(item.id);
    setIsDetailModalOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editWorkItem.title.trim()) return;
    const tags = editWorkItem.tagsString.split(',').map((t) => t.trim()).filter((t) => t.length > 0);
    dispatch(updateWorkItem({ ...editWorkItem, tags }));
    setIsEditModalOpen(false);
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
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  const activeDetailItem = useMemo(() => {
    return workItems.find((t) => t.id === detailItemId) || null;
  }, [workItems, detailItemId]);

  const handleEditClick = (item) => {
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
      tagsString: item.tags ? item.tags.join(', ') : ''
    });
    setIsEditModalOpen(true);
  };

  const getBurndownData = () => {
    if (totalTasks === 0 || !selectedCycle) return { linePath: '', areaPath: '', points: [], duration: 14, currentDay: 0 };
    const start = new Date(selectedCycle.startDate || new Date());
    const end = new Date(selectedCycle.endDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
    const durationDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    const today = new Date();
    const elapsedDays = Math.round((today - start) / (1000 * 60 * 60 * 24));
    const currentDay = Math.min(Math.max(0, elapsedDays), durationDays);
    const pointsArr = [];
    for (let i = 0; i <= currentDay; i++) {
      const remainingAtI = Math.max(0, Math.round(totalTasks - (completedTasks * (currentDay > 0 ? i / currentDay : 0))));
      pointsArr.push({
        x: 30 + (i / durationDays) * 320,
        y: 120 - (remainingAtI / (totalTasks || 1)) * 100,
        day: i,
        remaining: remainingAtI
      });
    }
    return {
      linePath: pointsArr.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
      points: pointsArr,
      duration: durationDays,
      currentDay
    };
  };

  const burndown = getBurndownData();

  return (
    <div className="space-y-6 text-left">
      <CycleSelector
        projects={projects}
        selectedProjectId={selectedProjectId}
        onProjectChange={handleProjectChange}
        activeRole={activeRole}
        onCreateTrigger={() => setIsModalOpen(true)}
      />

      {/* Horizontal Sprint Switcher Strip — eliminates empty left column completely */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {projectCycles.length === 0 ? (
          <div className="w-full py-6 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center gap-2 text-xs text-slate-400">
            <AlertCircle size={15} />
            <span>Bu proje için henüz bir sprint döngüsü oluşturulmamış.</span>
          </div>
        ) : (
          projectCycles.map((c) => {
            const isSelected = c.id === selectedCycleId;
            const cItems = workItems.filter((item) => item.cycleId === c.id);
            const cDone = cItems.filter((item) => item.status === 'done').length;
            const cPercent = cItems.length > 0 ? Math.round((cDone / cItems.length) * 100) : 0;
            const dotClass =
              c.status === 'active'
                ? 'bg-indigo-500'
                : c.status === 'completed'
                  ? 'bg-emerald-500'
                  : 'bg-slate-400';

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCycleId(c.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-600 font-medium'
                    : 'bg-white dark:bg-[#11141c] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : dotClass}`} />
                <span>{c.name}</span>
                <span className={`text-[11px] tabular-nums ${isSelected ? 'text-white/75' : 'text-slate-400 dark:text-slate-500'}`}>
                  %{cPercent}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Full-Width Active Sprint Content */}
      {!selectedCycle ? (
        <div className="py-16 text-center flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <Repeat size={28} className="text-slate-300 dark:text-slate-600 mb-2" />
          <h3 className="font-medium text-slate-700 dark:text-slate-300 text-sm">Sprint Seçin</h3>
          <p className="text-xs text-slate-400 mt-1">Yukarıdan bir sprint seçin veya yeni bir sprint oluşturun.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <CycleMetrics
            selectedCycle={selectedCycle}
            activeRole={activeRole}
            completedTasks={completedTasks}
            totalTasks={totalTasks}
            remainingTasks={remainingTasks}
            overdueTasks={overdueTasks}
            completionPercentage={completionPercentage}
            onStartCycle={handleStartCycle}
            onCompleteCycle={handleCompleteCycle}
            onPointsChange={handleCyclePointsChange}
            onDeleteCycle={() => handleDeleteCycle(() => setSelectedCycleId(''))}
            hasActiveSprint={hasActiveSprint}
            activeSprintName={activeSprintObj?.name || ''}
          />

          {/* Clean Underline Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-200/80 dark:border-slate-800/80">
            {[
              { id: 'board', label: 'Pano' },
              { id: 'backlog', label: `Sprint Backlog (${backlogWorkItems.length})` },
              { id: 'burndown', label: 'Burndown' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCycleTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer bg-transparent ${
                  activeCycleTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeCycleTab === 'board' && (
            <CycleBoard
              cycleWorkItems={cycleWorkItems}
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
              onRemoveFromCycle={handleRemoveFromCycle}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDrop={handleDrop}
              onCardClick={handleItemClick}
              onDueDateChange={handleDueDateChange}
              statuses={statuses}
            />
          )}

          {activeCycleTab === 'backlog' && (
            <CycleBacklog
              backlogWorkItems={backlogWorkItems}
              filteredBacklogItems={filteredBacklogItems}
              backlogSearchQuery={backlogSearchQuery}
              onSearchChange={(e) => setBacklogSearchQuery(e.target.value)}
              onAddTaskToCycle={handleAddTaskToCycle}
              selectedCycleId={selectedCycleId}
              activeRole={activeRole}
            />
          )}

          {activeCycleTab === 'burndown' && (
            <CycleBurndown
              selectedCycle={selectedCycle}
              totalTasks={totalTasks}
              remainingTasks={remainingTasks}
              burndown={burndown}
            />
          )}
        </div>
      )}

      <CreateCycleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleCreateCycleSubmit} />

      <WorkItemModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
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
        statuses={statuses}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />

      <BulkActionsBar
        selectedItemIds={selectedItemIds}
        activeRole={activeRole}
        onBulkStatusChange={handleBulkStatusChange}
        onBulkDelete={handleBulkDelete}
        onClearSelection={() => setSelectedItemIds([])}
      />
    </div>
  );
}

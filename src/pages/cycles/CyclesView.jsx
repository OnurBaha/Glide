import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Calendar, Sparkles, AlertCircle } from 'lucide-react';
import { createCycle, updateCycle, fetchCycles, deleteCycle } from '../../store/slices/cyclesSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchSettings } from '../../store/slices/settingsSlice';
import { fetchModules } from '../../store/slices/modulesSlice';
import {
  updateWorkItem,
  deleteWorkItem,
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

export default function CyclesView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCycles());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchSettings());
    dispatch(fetchModules());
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

  const statuses = useMemo(() => {
    return workflowStates.filter(s => s.id !== 'backlog').map((s) => {
      const bgClass = s.color?.split(' ')[0] || 'bg-slate-500';
      let dotColor = bgClass;
      if (s.id === 'todo') dotColor = 'bg-cyan-500';
      else if (s.id === 'in_progress') dotColor = 'bg-amber-500';
      else if (s.id === 'done') dotColor = 'bg-emerald-500';
      else dotColor = bgClass.replace('-100', '-500');

      return {
        id: s.id,
        name: s.name,
        color: dotColor,
        bgLight: bgClass + '/30'
      };
    });
  }, [workflowStates]);

  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const cycles = useMemo(() => {
    return rawCycles.filter(c => projects.some(p => p.id === c.projectId));
  }, [rawCycles, projects]);

  const workItems = useMemo(() => {
    return rawWorkItems.filter(t => projects.some(p => p.id === t.projectId));
  }, [rawWorkItems, projects]);

  const modules = useMemo(() => {
    return rawModules.filter(m => projects.some(p => p.id === m.projectId));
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
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }
    if (idParam) {
      setSelectedCycleId(idParam);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('id');
        return next;
      }, { replace: true });
    }
  }, [createParam, idParam, projectParam, setSearchParams]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCycleName, setNewCycleName] = useState('');
  const [newCycleStartDate, setNewCycleStartDate] = useState('');
  const [newCycleEndDate, setNewCycleEndDate] = useState('');
  const [newCycleTargetPoints, setNewCycleTargetPoints] = useState(40);

  const [draggedOverColumn, setDraggedOverColumn] = useState(null);
  const [shouldSelectLatest, setShouldSelectLatest] = useState(false);

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [detailItemId, setDetailItemId] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null, type: 'danger', confirmText: '' });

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
      setSelectedCycleId(active ? active.id : (projectCycles[0]?.id || ''));
    }
  }, [selectedProjectId, cycles, shouldSelectLatest]);

  const handleProjectChange = (e) => {
    setSelectedProjectId(e.target.value);
  };

  const handleCreateCycleSubmit = (e) => {
    e.preventDefault();
    if (!newCycleName.trim()) return;

    dispatch(createCycle({
      projectId: selectedProjectId,
      name: newCycleName,
      startDate: newCycleStartDate,
      endDate: newCycleEndDate,
      targetPoints: Number(newCycleTargetPoints) || 40,
    }));

    setNewCycleName('');
    setNewCycleStartDate('');
    setNewCycleEndDate('');
    setNewCycleTargetPoints(40);
    setIsModalOpen(false);
    setShouldSelectLatest(true);
  };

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

  const handleDragStart = (e, itemId) => {
    e.dataTransfer.setData('text/plain', itemId);
    e.currentTarget.classList.add('opacity-40');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('opacity-40');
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
    const itemId = e.dataTransfer.getData('text/plain');
    if (itemId) {
      dispatch(updateWorkItem({ id: itemId, status: colId }));
    }
    setDraggedOverColumn(null);
  };

  const handleAddTaskToCycle = (taskId) => {
    if (!selectedCycleId) return;
    dispatch(updateWorkItem({ id: taskId, cycleId: selectedCycleId }));
  };

  const activeSprintObj = useMemo(() => {
    return projectCycles.find((c) => c.status === 'active' && c.id !== selectedCycleId);
  }, [projectCycles, selectedCycleId]);

  const hasActiveSprint = Boolean(activeSprintObj);

  const handleStartCycle = () => {
    if (!selectedCycleId) return;

    if (hasActiveSprint) {
      setConfirmModal({
        isOpen: true,
        title: 'Yeni Sprint Başlatılamaz!',
        message: `Şu anda "${activeSprintObj?.name || 'Aktif Sprint'}" isimli sprint aktif durumda. Aynı anda sadece 1 sprint çalışabilir. Yenisini başlatmak için önce mevcut aktif sprinti tamamlamalısınız.`,
        type: 'warning',
        confirmText: 'Anlaşıldı',
        onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
      });
      return;
    }

    dispatch(updateCycle({ id: selectedCycleId, status: 'active' }));
  };

  const handleCompleteCycle = () => {
    if (!selectedCycleId) return;
    const cycleTasks = workItems.filter(t => t.cycleId === selectedCycleId);
    const uncompletedTasks = cycleTasks.filter(t => t.status !== 'done');

    setConfirmModal({
      isOpen: true,
      title: 'Sprint\'i Tamamla ve Kapat',
      message: uncompletedTasks.length > 0
        ? `Bu sprint'te henüz tamamlanmamış ${uncompletedTasks.length} adet görev bulunuyor. Sprint'i tamamladığınızda kalan işler otomatik olarak Backlog alanına aktarılacaktır.`
        : 'Tüm görevler tamamlandı. Sprint kapatılacaktır.',
      type: 'info',
      confirmText: 'Sprint\'i Tamamla',
      onConfirm: () => {
        uncompletedTasks.forEach(t => {
          dispatch(updateWorkItem({ id: t.id, cycleId: null }));
        });
        dispatch(updateCycle({ id: selectedCycleId, status: 'completed' }));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleCyclePointsChange = (points) => {
    if (!selectedCycleId) return;
    dispatch(updateCycle({ id: selectedCycleId, targetPoints: Number(points) || 0 }));
  };

  const handleRemoveFromCycle = (taskId) => {
    dispatch(updateWorkItem({ id: taskId, cycleId: null }));
  };

  const handleDeleteCycle = () => {
    if (!selectedCycleId) return;
    setConfirmModal({
      isOpen: true,
      title: 'Döngüyü Sil',
      message: 'Bu döngüyü silmek istediğinize emin misiniz? Döngü içindeki görevler backlog alanına geri dönecektir.',
      type: 'danger',
      onConfirm: () => {
        dispatch(deleteCycle(selectedCycleId));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        setShouldSelectLatest(true);
      }
    });
  };

  const handleSelectItem = (id) => {
    setSelectedItemIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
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
      tagsString: item.tags ? item.tags.join(', ') : ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editWorkItem.title.trim()) return;

    const tags = editWorkItem.tagsString
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    dispatch(updateWorkItem({
      ...editWorkItem,
      tags
    }));

    setIsEditModalOpen(false);
    setEditingItem(null);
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

  const activeDetailItem = useMemo(() => {
    return workItems.find(t => t.id === detailItemId) || null;
  }, [workItems, detailItemId]);

  const getBurndownData = () => {
    if (totalTasks === 0 || !selectedCycle) {
      return { linePath: '', areaPath: '', points: [], duration: 14, currentDay: 0 };
    }

    const start = new Date(selectedCycle.startDate || new Date());
    const end = new Date(selectedCycle.endDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const durationDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const elapsedDays = Math.round((today - start) / (1000 * 60 * 60 * 24));
    const currentDay = Math.min(Math.max(0, elapsedDays), durationDays);

    let pointsArr = [];
    const chartWidth = 320;
    const chartHeight = 100;
    const leftOffset = 30;
    const bottomBaseline = 120;

    for (let i = 0; i <= currentDay; i++) {
      const progressRatio = currentDay > 0 ? i / currentDay : 0;
      const completedAtI = completedTasks * progressRatio;
      const remainingAtI = Math.max(0, Math.round(totalTasks - completedAtI));

      const x = leftOffset + (i / durationDays) * chartWidth;
      const y = totalTasks > 0 ? bottomBaseline - (remainingAtI / totalTasks) * chartHeight : bottomBaseline;
      pointsArr.push({ x, y, day: i, remaining: remainingAtI });
    }

    if (pointsArr.length === 0) {
      return { linePath: '', areaPath: '', points: [], duration: durationDays, currentDay };
    }

    const linePath = pointsArr.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const firstPoint = pointsArr[0];
    const lastPoint = pointsArr[pointsArr.length - 1];
    const areaPath = `${linePath} L ${lastPoint.x} ${bottomBaseline} L ${firstPoint.x} ${bottomBaseline} Z`;

    return { linePath, areaPath, points: pointsArr, duration: durationDays, currentDay };
  };

  const burndown = getBurndownData();

  const [activeCycleTab, setActiveCycleTab] = useState('board'); // 'board' | 'backlog' | 'burndown'

  return (
    <div className="view-container pb-12">
      <CycleSelector
        projects={projects}
        selectedProjectId={selectedProjectId}
        onProjectChange={handleProjectChange}
        activeRole={activeRole}
        onCreateTrigger={() => setIsModalOpen(true)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: All Cycles List (3 cols) */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-sky-400 tracking-wider uppercase">Tüm Döngüler</h3>
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-full font-bold">
              {projectCycles.length}
            </span>
          </div>

          <div className="flex flex-col gap-3 max-h-[70vh] overflow-y-auto pr-1 no-scrollbar">
            {projectCycles.length === 0 ? (
              <div className="p-6 text-center bg-white/40 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <AlertCircle size={24} className="text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-medium">Bu proje için henüz bir döngü oluşturulmamış.</p>
              </div>
            ) : (
              projectCycles.map((c) => {
                const isSelected = c.id === selectedCycleId;
                const cItems = workItems.filter(item => item.cycleId === c.id);
                const cDone = cItems.filter(item => item.status === 'done').length;
                const cPercent = cItems.length > 0 ? Math.round((cDone / cItems.length) * 100) : 0;

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCycleId(c.id)}
                    className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${isSelected
                        ? 'bg-white dark:bg-slate-800 border-sky-500 ring-2 ring-sky-500/20 shadow-md'
                        : 'bg-white/40 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800'
                      }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className={`text-xs font-bold ${isSelected ? 'text-sky-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {c.name}
                      </h4>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase border ${c.status === 'completed'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : c.status === 'active'
                            ? 'bg-sky-500/15 border-sky-500/30 text-sky-300 animate-pulse'
                            : 'bg-slate-500/15 border-slate-500/30 text-slate-400'
                        }`}>
                        {c.status === 'completed' ? 'Tamamlandı' : c.status === 'active' ? 'Aktif' : 'Gelecek'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium mb-3">
                      <Calendar size={10} />
                      <span>
                        {c.startDate ? new Date(c.startDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '...'} - {c.endDate ? new Date(c.endDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '...'}
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] font-semibold text-slate-400 mb-1">
                        <span>{cItems.length} İş Öğesi</span>
                        <span>%{cPercent}</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${c.status === 'completed' ? 'bg-emerald-500' : 'bg-sky-500'}`}
                          style={{ width: `${cPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Sprint View (9 cols) */}
        <div className="xl:col-span-9 flex flex-col gap-5">
          {!selectedCycle ? (
            <div className="premium-card p-12 text-center flex flex-col items-center justify-center">
              <Sparkles size={36} className="text-sky-400/40 mb-3" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Sprint Seçin</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Detayları görüntülemek ve planlama yapmak için sol taraftaki menüden bir döngü seçin veya yeni bir döngü ekleyin.
              </p>
            </div>
          ) : (
            <>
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
                onDeleteCycle={handleDeleteCycle}
                hasActiveSprint={hasActiveSprint}
                activeSprintName={activeSprintObj?.name || ''}
              />

              {/* View Mode Sub-tabs */}
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCycleTab('board')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ${
                      activeCycleTab === 'board'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    Pano (Kanban)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCycleTab('backlog')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ${
                      activeCycleTab === 'backlog'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    Sprint Backlog ({backlogWorkItems.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCycleTab('burndown')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ${
                      activeCycleTab === 'burndown'
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    Burndown Grafiği
                  </button>
                </div>
              </div>

              {/* Tab Contents */}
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
                <div className="w-full">
                  <CycleBacklog
                    backlogWorkItems={backlogWorkItems}
                    filteredBacklogItems={filteredBacklogItems}
                    backlogSearchQuery={backlogSearchQuery}
                    onSearchChange={(e) => setBacklogSearchQuery(e.target.value)}
                    onAddTaskToCycle={handleAddTaskToCycle}
                    selectedCycleId={selectedCycleId}
                    activeRole={activeRole}
                  />
                </div>
              )}

              {activeCycleTab === 'burndown' && (
                <div className="w-full">
                  <CycleBurndown
                    selectedCycle={selectedCycle}
                    totalTasks={totalTasks}
                    remainingTasks={remainingTasks}
                    burndown={burndown}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <CreateCycleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateCycleSubmit}
        newCycleName={newCycleName}
        setNewCycleName={setNewCycleName}
        newCycleStartDate={newCycleStartDate}
        setNewCycleStartDate={setNewCycleStartDate}
        newCycleEndDate={newCycleEndDate}
        setNewCycleEndDate={setNewCycleEndDate}
        newCycleTargetPoints={newCycleTargetPoints}
        setNewCycleTargetPoints={setNewCycleTargetPoints}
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
        modules={[]}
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
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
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

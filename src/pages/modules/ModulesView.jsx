import React, { useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  Calendar,
  X,
  Layers
} from 'lucide-react';
import { fetchModules, createModule, updateModule } from '../../store/slices/modulesSlice';
import { createWorkItem, updateWorkItem, fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';

import ModuleSidebar from '../../components/modules/ModuleSidebar';
import ModuleDetails from '../../components/modules/ModuleDetails';
import ModuleTasks from '../../components/modules/ModuleTasks';
import ModuleTimeline from '../../components/modules/ModuleTimeline';
import CreateModuleModal from '../../components/modules/CreateModuleModal';

export default function ModulesView() {
  const dispatch = useDispatch();

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const modules = useSelector((state) => state.modules.list);
  const workItems = useSelector((state) => state.workItems.list);
  const people = useSelector((state) => state.people.list);

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchModules());
    dispatch(fetchWorkItems());
    dispatch(fetchPeople());
  }, [dispatch]);

  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (location.state?.projectId) {
      setSelectedProjectId(location.state.projectId);
    }
  }, [location.state]);

  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const createParam = searchParams.get('create');
  const idParam = searchParams.get('id');
  const projectParam = searchParams.get('project');

  useEffect(() => {
    if (projectParam) {
      setSelectedProjectId(projectParam);
    }
    if (createParam === 'true') {
      setIsCreateModalOpen(true);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('create');
        return next;
      }, { replace: true });
    }
    if (idParam) {
      setSelectedModuleId(idParam);
      setIsDetailDrawerOpen(true);
      setSearchParams(prev => {
        const next = new URLSearchParams(prev);
        next.delete('id');
        return next;
      }, { replace: true });
    }
  }, [createParam, idParam, projectParam, setSearchParams]);

  const [viewMode, setViewMode] = useState('list'); 
  const [groupBy, setGroupBy] = useState('milestone'); 
  const [expandedGroups, setExpandedGroups] = useState({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [backlogTaskIdToLink, setBacklogTaskIdToLink] = useState('');

  const [newModuleData, setNewModuleData] = useState({
    name: '',
    desc: '',
    leadId: '',
    status: 'Planned',
    startDate: '',
    endDate: '',
    milestone: '',
    feature: ''
  });

  useEffect(() => {
    if (projects.length > 0 && (!selectedProjectId || !projects.some(p => p.id === selectedProjectId))) {
      setSelectedProjectId(projects[0].id);
      setSelectedModuleId('');
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (activeRole === 'Member' || activeRole === 'Guest') {
      setGroupBy('feature');
    }
  }, [activeRole]);

  const projectModules = useMemo(() => {
    return modules.filter((m) => m.projectId === selectedProjectId);
  }, [modules, selectedProjectId]);

  const activeModule = useMemo(() => {
    if (!selectedModuleId && projectModules.length > 0) {
      return projectModules[0];
    }
    return projectModules.find((m) => m.id === selectedModuleId) || projectModules[0];
  }, [projectModules, selectedModuleId]);

  useEffect(() => {
    if (projectModules.length > 0) {
      setSelectedModuleId(projectModules[0].id);
    } else {
      setSelectedModuleId('');
    }
  }, [selectedProjectId, projectModules]);

  const calculateModuleProgress = (modId, fallbackProgress) => {
    const linkedTasks = workItems.filter((t) => t.moduleId === modId);
    if (linkedTasks.length === 0) return fallbackProgress || 0;
    const completedTasks = linkedTasks.filter((t) => t.status === 'done');
    return Math.round((completedTasks.length / linkedTasks.length) * 100);
  };

  const groupedModules = useMemo(() => {
    let filtered = projectModules;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.name?.toLowerCase().includes(q) ||
          m.desc?.toLowerCase().includes(q) ||
          m.milestone?.toLowerCase().includes(q) ||
          m.feature?.toLowerCase().includes(q)
      );
    }

    const groups = {};
    filtered.forEach((mod) => {
      let key = 'Diğer';
      if (groupBy === 'milestone') {
        key = mod.milestone || 'Milestone Tanımlanmamış';
      } else if (groupBy === 'feature') {
        key = mod.feature || 'Özellik Grubu Yok';
      } else if (groupBy === 'status') {
        key = mod.status === 'Completed' ? 'Tamamlandı' : mod.status === 'In Progress' ? 'Devam Ediyor' : 'Planlandı';
      } else {
        key = 'Tüm Epikler / Modüller';
      }

      if (!groups[key]) groups[key] = [];
      groups[key].push(mod);
    });

    return groups;
  }, [projectModules, groupBy, searchQuery]);

  useEffect(() => {
    const initialExpanded = {};
    Object.keys(groupedModules).forEach((key) => {
      initialExpanded[key] = true;
    });
    setExpandedGroups(initialExpanded);
  }, [groupBy, selectedProjectId]);

  const toggleGroupExpand = (key) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getGroupStats = (groupMods) => {
    const count = groupMods.length;
    if (count === 0) return { count: 0, avgProgress: 0 };
    const totalProg = groupMods.reduce((sum, m) => sum + calculateModuleProgress(m.id, m.progress), 0);
    return {
      count,
      avgProgress: Math.round(totalProg / count)
    };
  };

  const handleUpdateField = (field, value) => {
    if (!activeModule) return;
    dispatch(updateModule({ id: activeModule.id, [field]: value }));
  };

  const handleToggleTask = (taskId, currentStatus) => {
    const nextStatus = currentStatus === 'done' ? 'todo' : 'done';
    dispatch(updateWorkItem({ id: taskId, status: nextStatus }));
  };

  const handleUnlinkTask = (taskId) => {
    dispatch(updateWorkItem({ id: taskId, moduleId: '' }));
  };

  const handleLinkBacklogTask = (e) => {
    e.preventDefault();
    if (!backlogTaskIdToLink || !activeModule) return;
    dispatch(updateWorkItem({ id: backlogTaskIdToLink, moduleId: activeModule.id }));
    setBacklogTaskIdToLink('');
  };

  const handleQuickAddTaskSubmit = (e) => {
    e.preventDefault();
    if (!quickTaskTitle.trim() || !activeModule) return;

    dispatch(createWorkItem({
      title: quickTaskTitle.trim(),
      projectId: selectedProjectId,
      moduleId: activeModule.id,
      status: 'todo',
      priority: 'MEDIUM',
      assigneeId: activeRole === 'Member' ? currentUser?.id : null
    }));

    setQuickTaskTitle('');
  };

  const handleCreateModuleSubmit = (e) => {
    e.preventDefault();
    if (!newModuleData.name.trim()) return;

    dispatch(createModule({
      projectId: selectedProjectId,
      name: newModuleData.name,
      desc: newModuleData.desc,
      leadId: newModuleData.leadId || null,
      status: newModuleData.status,
      startDate: newModuleData.startDate || null,
      endDate: newModuleData.endDate || null,
      milestone: newModuleData.milestone || '',
      feature: newModuleData.feature || '',
      progress: 0
    }));

    setNewModuleData({
      name: '',
      desc: '',
      leadId: '',
      status: 'Planned',
      startDate: '',
      endDate: '',
      milestone: '',
      feature: ''
    });
    setIsCreateModalOpen(false);
  };

  const activeModuleTasks = useMemo(() => {
    if (!activeModule) return [];
    return workItems.filter((t) => t.moduleId === activeModule.id);
  }, [workItems, activeModule]);

  const backlogTasks = useMemo(() => {
    return workItems.filter((t) => t.projectId === selectedProjectId && (!t.moduleId || t.moduleId === ''));
  }, [workItems, selectedProjectId]);

  const activeModuleLead = useMemo(() => {
    if (!activeModule) return null;
    return people.find((p) => p.id === activeModule.leadId);
  }, [people, activeModule]);

  return (
    <div className="view-container">
      
      {/* Header Row 1: Title & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 text-left">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Layers className="text-indigo-500" size={26} />
            <span>Epikler & Modüller</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">
            Genel proje hedeflerinizi Epiklere bölün, modülleri planlayın ve ilerleme durumlarını izleyin.
          </p>
        </div>

        {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 text-white font-extrabold text-xs rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer border-none flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>Epic Oluştur</span>
          </button>
        )}
      </div>

      {/* Header Row 2: Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          {/* Solid High Contrast Project Selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2 shadow-2xs">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">PROJE:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-transparent border-none text-xs font-black text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-2"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">{p.name}</option>
              ))}
            </select>
          </div>

          {/* View Toggles */}
          <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black transition-all ${viewMode === 'list'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
            >
              <LayoutGrid size={14} />
              <span>Liste & Detay</span>
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black transition-all ${viewMode === 'timeline'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
            >
              <Calendar size={14} />
              <span>Yol Haritası</span>
            </button>
          </div>
        </div>

        {viewMode === 'list' && (
          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">GRUPLA:</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="bg-transparent border-none text-xs font-black text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-2"
            >
              {activeRole !== 'Member' && activeRole !== 'Guest' && <option value="milestone" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Milestone (Sürüm Fazları)</option>}
              <option value="feature" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Feature (Özellik Alanları)</option>
              <option value="status" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Duruma Göre</option>
              <option value="none" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Grup Yok</option>
            </select>
          </div>
        )}
      </div>

      {viewMode === 'list' && (
        <div className="relative w-full max-w-md mb-6">
          <input
            type="text"
            placeholder="Modül, epic veya etiket ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none text-slate-900 dark:text-white placeholder-slate-400 shadow-2xs font-semibold focus:border-indigo-500 transition-all"
          />
          <X
            size={14}
            className={`absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer ${searchQuery ? 'block' : 'hidden'}`}
            onClick={() => setSearchQuery('')}
          />
        </div>
      )}

      {viewMode === 'list' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ModuleSidebar
            groupedModules={groupedModules}
            expandedGroups={expandedGroups}
            activeModule={activeModule}
            people={people}
            workItems={workItems}
            groupBy={groupBy}
            selectedModuleId={selectedModuleId}
            onSelectModuleId={setSelectedModuleId}
            onToggleGroupExpand={toggleGroupExpand}
            getGroupStats={getGroupStats}
            calculateModuleProgress={calculateModuleProgress}
          />

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            {activeModule ? (
              <div className="flex flex-col gap-6 text-left">
                <ModuleDetails
                  activeModule={activeModule}
                  activeModuleLead={activeModuleLead}
                  people={people}
                  activeModuleTasks={activeModuleTasks}
                  calculateModuleProgress={calculateModuleProgress}
                  onUpdateField={handleUpdateField}
                  activeRole={activeRole}
                />

                <ModuleTasks
                  activeModuleTasks={activeModuleTasks}
                  people={people}
                  activeRole={activeRole}
                  backlogTaskIdToLink={backlogTaskIdToLink}
                  quickTaskTitle={quickTaskTitle}
                  backlogTasks={backlogTasks}
                  onToggleTask={handleToggleTask}
                  onUnlinkTask={handleUnlinkTask}
                  onLinkBacklogTask={handleLinkBacklogTask}
                  onQuickAddTaskSubmit={handleQuickAddTaskSubmit}
                  setBacklogTaskIdToLink={setBacklogTaskIdToLink}
                  setQuickTaskTitle={setQuickTaskTitle}
                />
              </div>
            ) : (
              <div className="p-8 text-center bg-white/50 border rounded-3xl text-slate-400 h-64 flex flex-col justify-center items-center">
                <Layers className="text-slate-300 mb-2" size={32} />
                <p className="text-sm font-semibold">Seçili Modül Bulunmuyor</p>
                <p className="text-xs mt-1">Lütfen sol taraftaki listeden bir Epic seçin.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <ModuleTimeline
          projectModules={projectModules}
          activeModule={activeModule}
          people={people}
          activeRole={activeRole}
          isDetailDrawerOpen={isDetailDrawerOpen}
          activeModuleTasks={activeModuleTasks}
          onSelectModuleId={setSelectedModuleId}
          onSetIsDetailDrawerOpen={setIsDetailDrawerOpen}
          onUpdateField={handleUpdateField}
          onToggleTask={handleToggleTask}
          onUnlinkTask={handleUnlinkTask}
          calculateModuleProgress={calculateModuleProgress}
        />
      )}

      <CreateModuleModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateModuleSubmit}
        newModuleData={newModuleData}
        setNewModuleData={setNewModuleData}
        people={people}
      />
    </div>
  );
}

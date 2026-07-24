import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  Briefcase,
  Repeat,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Tag,
  ArrowRight
} from 'lucide-react';
import { fetchWorkItems, updateWorkItem } from '../../store/slices/workItemsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { isOverdue, formatDate } from '../../utils/dashboardUtils';

export default function MyWorkView() {
  const dispatch = useDispatch();

  const currentUser = useSelector((state) => state.auth.currentUser);
  const activeRole = useSelector((state) => state.auth.activeRole);

  const workItems = useSelector((state) => state.workItems?.list || []);
  const projects = useSelector((state) => state.projects?.list || []);
  const cycles = useSelector((state) => state.cycles?.list || []);

  const [statusTab, setStatusTab] = useState('active'); // 'active', 'overdue', 'done'

  useEffect(() => {
    dispatch(fetchWorkItems());
    dispatch(fetchProjects());
    dispatch(fetchCycles());
  }, [dispatch]);

  // Tasks assigned to current user
  const myTasks = useMemo(() => {
    return workItems.filter((t) => t.assigneeId === currentUser?.id || t.creatorId === currentUser?.id);
  }, [workItems, currentUser]);

  const activeTasks = useMemo(() => {
    return myTasks.filter((t) => t.status !== 'done');
  }, [myTasks]);

  const overdueTasks = useMemo(() => {
    return myTasks.filter((t) => isOverdue(t.dueDate, t.status));
  }, [myTasks]);

  const doneTasks = useMemo(() => {
    return myTasks.filter((t) => t.status === 'done');
  }, [myTasks]);

  // Projects user is part of
  const myProjects = useMemo(() => {
    return projects.filter((p) => p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id);
  }, [projects, currentUser]);

  // Sprints user is part of
  const myActiveCycles = useMemo(() => {
    return cycles.filter((c) => c.status === 'active' && myProjects.some(p => p.id === c.projectId));
  }, [cycles, myProjects]);

  const displayedTasks = statusTab === 'active' ? activeTasks : statusTab === 'overdue' ? overdueTasks : doneTasks;

  const handleToggleTaskStatus = (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    dispatch(updateWorkItem({ id: task.id, status: nextStatus }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-left space-y-8">
      {/* 1. Header Banner */}
      <div className="world-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full text-xs font-black uppercase mb-3">
            <Sparkles size={14} className="animate-spin" /> Kişisel Komuta Merkezi
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Benim İşlerim, {currentUser?.name || 'Kullanıcı'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-semibold mt-2 max-w-2xl leading-relaxed">
            Size atanmış toplam <span className="text-sky-400 font-black">{activeTasks.length} aktif görev</span> ve <span className="text-rose-400 font-black">{overdueTasks.length} gecikmiş iş</span> bulunmaktadır.
          </p>
        </div>

        {/* Metric Pills */}
        <div className="flex gap-3 shrink-0 flex-wrap">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl text-center">
            <div className="text-2xl font-black text-sky-400">{activeTasks.length}</div>
            <div className="text-[10px] font-extrabold uppercase text-slate-300">Aktif Görev</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl text-center">
            <div className="text-2xl font-black text-rose-400">{overdueTasks.length}</div>
            <div className="text-[10px] font-extrabold uppercase text-slate-300">Geciken</div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-2xl text-center">
            <div className="text-2xl font-black text-emerald-400">{doneTasks.length}</div>
            <div className="text-[10px] font-extrabold uppercase text-slate-300">Tamamlanan</div>
          </div>
        </div>
      </div>

      {/* 2. Main Content Grid (Tasks + Projects & Cycles Sidebar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Task List View */}
        <div className="lg:col-span-2 space-y-6">
          <div className="world-card p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckSquare size={20} className="text-indigo-500" /> Atanmış İş Öğelerim
                </h3>
                <p className="text-xs font-semibold text-slate-400 mt-0.5">Üzerinde çalıştığınız sorumluluklarınız.</p>
              </div>

              {/* Status Tabs */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setStatusTab('active')}
                  className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none ${
                    statusTab === 'active' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Aktif ({activeTasks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusTab('overdue')}
                  className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none ${
                    statusTab === 'overdue' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Geciken ({overdueTasks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusTab('done')}
                  className={`px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer border-none ${
                    statusTab === 'done' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Biten ({doneTasks.length})
                </button>
              </div>
            </div>

            {/* Task Items Render */}
            {displayedTasks.length === 0 ? (
              <div className="py-16 text-center text-slate-400 font-semibold space-y-2">
                <CheckCircle2 size={40} className="mx-auto text-emerald-500 opacity-40" />
                <p>Bu kategoride herhangi bir iş öğeniz bulunmuyor.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayedTasks.map((task) => {
                  const taskProj = projects.find(p => p.id === task.projectId);
                  const isTaskOverdue = isOverdue(task.dueDate, task.status);

                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:border-indigo-500/50 transition-all shadow-2xs flex items-center justify-between gap-4 group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTaskStatus(task)}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all cursor-pointer border-none ${
                            task.status === 'done'
                              ? 'bg-emerald-500 text-white'
                              : 'border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                          }`}
                        >
                          {task.status === 'done' && <CheckCircle2 size={16} />}
                        </button>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                              style={{ backgroundColor: taskProj?.color || '#6366f1' }}
                            >
                              {taskProj?.name || 'Proje'}
                            </span>
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${
                              task.priority === 'HIGH' ? 'bg-rose-500/15 text-rose-500 border-rose-500/30' : 'bg-slate-500/15 text-slate-500 border-slate-500/30'
                            }`}>
                              {task.priority || 'Orta'}
                            </span>
                          </div>
                          <h4 className={`font-bold text-sm text-slate-900 dark:text-white mt-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors ${
                            task.status === 'done' ? 'line-through text-slate-400' : ''
                          }`}>
                            {task.title}
                          </h4>
                        </div>
                      </div>

                      {/* Due Date & Detail Link */}
                      <div className="flex items-center gap-3 shrink-0">
                        {task.dueDate && (
                          <div className={`flex items-center gap-1.5 text-xs font-extrabold ${
                            isTaskOverdue ? 'text-rose-500 animate-pulse' : 'text-slate-400'
                          }`}>
                            {isTaskOverdue ? <AlertTriangle size={14} /> : <Clock size={14} />}
                            <span>{formatDate(task.dueDate)}</span>
                          </div>
                        )}
                        <NavLink
                          to={`/is-ogeleri?id=${task.id}`}
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-indigo-600 transition-all"
                          title="Detayı Gör"
                        >
                          <ArrowRight size={14} />
                        </NavLink>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Projects & Sprints */}
        <div className="space-y-6">
          
          {/* My Projects */}
          <div className="world-card p-6 space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase size={18} className="text-sky-500" /> Üye Olduğum Projeler
            </h3>
            <div className="space-y-2.5">
              {myProjects.map((p) => (
                <NavLink
                  key={p.id}
                  to={`/projeler?id=${p.id}`}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between hover:border-sky-500/50 transition-all text-decoration-none group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color || '#0ea5e9' }}></span>
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate group-hover:text-sky-500">{p.name}</span>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-full">
                    {p.status || 'Aktif'}
                  </span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* My Sprints */}
          <div className="world-card p-6 space-y-4">
            <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Repeat size={18} className="text-purple-500" /> Aktif Sprintlerim
            </h3>
            <div className="space-y-2.5">
              {myActiveCycles.length === 0 ? (
                <p className="text-xs text-slate-400 font-semibold">Şu an aktif bir sprintiniz yok.</p>
              ) : (
                myActiveCycles.map((c) => (
                  <NavLink
                    key={c.id}
                    to={`/donguler?id=${c.id}`}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between hover:border-purple-500/50 transition-all text-decoration-none group"
                  >
                    <div>
                      <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-purple-500">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{c.startDate} - {c.endDate}</div>
                    </div>
                    <span className="text-[10px] font-black px-2 py-0.5 bg-purple-500/15 text-purple-500 border border-purple-500/30 rounded-full">
                      Aktif
                    </span>
                  </NavLink>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

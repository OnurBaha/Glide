import React, { useMemo, useEffect } from 'react';
import { Layers, User, Calendar, Flag, Sparkles, CheckCircle2, Clock, Zap } from 'lucide-react';
import { statusTranslations } from '../../utils/moduleUtils';

export default function ModuleDetails({
  activeModule,
  activeModuleLead,
  people = [],
  activeModuleTasks = [],
  calculateModuleProgress,
  onUpdateField,
  activeRole
}) {
  const isReadOnly = activeRole !== 'Admin' && activeRole !== 'Project Manager';
  const progress = calculateModuleProgress(activeModule.id, activeModule.progress);
  
  const todoCount = activeModuleTasks.filter((t) => t.status === 'todo').length;
  const inProgressCount = activeModuleTasks.filter((t) => t.status === 'in_progress').length;
  const doneCount = activeModuleTasks.filter((t) => t.status === 'done').length;
  const totalTasks = activeModuleTasks.length;

  // Automated Status Logic based on underlying tasks
  const computedStatus = useMemo(() => {
    if (totalTasks === 0) return activeModule.status || 'Planned';
    if (doneCount === totalTasks) return 'Completed';
    if (doneCount > 0 || inProgressCount > 0) return 'In Progress';
    return 'Planned';
  }, [totalTasks, doneCount, inProgressCount, activeModule.status]);

  useEffect(() => {
    if (totalTasks > 0 && computedStatus !== activeModule.status) {
      onUpdateField('status', computedStatus);
    }
  }, [computedStatus, activeModule.status, totalTasks, onUpdateField]);

  return (
    <div className="flex flex-col gap-6 text-left animate-in fade-in duration-300">
      
      {/* Title & Scope Header */}
      <div className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3.5 py-1.5 rounded-2xl border border-indigo-500/30 tracking-wider uppercase">
            <Layers size={14} />
            <span>EPİC KAPSAMI</span>
          </span>

          {totalTasks > 0 ? (
            <div className="flex items-center gap-2">
              <span 
                className={`inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 rounded-2xl border shadow-xs select-none ${
                  computedStatus === 'Completed'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : computedStatus === 'In Progress'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
                }`}
                title="Bu Epic'in durumu altındaki görevlerin tamamlanma oranına göre otomatik hesaplanmaktadır."
              >
                <Zap size={14} className="text-amber-500" />
                <span>Otomatik: {computedStatus === 'Completed' ? 'Tamamlandı (%100)' : computedStatus === 'In Progress' ? 'Devam Ediyor' : 'Planlandı'}</span>
              </span>
            </div>
          ) : (
            <select
              value={activeModule.status}
              onChange={(e) => onUpdateField('status', e.target.value)}
              disabled={isReadOnly}
              className={`text-xs font-extrabold px-4 py-2 rounded-2xl border focus:outline-none cursor-pointer transition-all ${
                activeModule.status === 'Completed'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : activeModule.status === 'In Progress'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                  : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
              } disabled:opacity-75 disabled:cursor-not-allowed`}
            >
              <option value="Planned" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Planlandı</option>
              <option value="In Progress" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Devam Ediyor</option>
              <option value="Completed" className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">Tamamlandı</option>
            </select>
          )}
        </div>

        <input
          type="text"
          value={activeModule.name}
          onChange={(e) => onUpdateField('name', e.target.value)}
          disabled={isReadOnly}
          className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white bg-transparent border-none outline-none focus:bg-white dark:focus:bg-slate-800 focus:px-3 focus:py-1 focus:rounded-2xl w-full transition-all disabled:opacity-75"
        />

        <textarea
          value={activeModule.desc || ''}
          onChange={(e) => onUpdateField('desc', e.target.value)}
          disabled={isReadOnly}
          placeholder="Epic açıklaması ekleyin..."
          className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-semibold bg-transparent border-none outline-none focus:bg-white dark:focus:bg-slate-800 focus:p-3 focus:rounded-2xl w-full h-16 resize-none leading-relaxed disabled:opacity-75"
        />
      </div>

      {/* Primary Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Lead Selector Card */}
        <div className="flex flex-col justify-between gap-3 p-5 bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <User size={13} className="text-indigo-500" /> Epic Sorumlusu
          </span>
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3">
              <img
                src={activeModuleLead?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb"}
                className="w-11 h-11 rounded-2xl object-cover ring-2 ring-indigo-500/30 shrink-0"
                alt=""
              />
              <div className="min-w-0">
                <p className="text-xs font-black text-slate-900 dark:text-white truncate">{activeModuleLead?.name || 'Sorumlu Seçilmedi'}</p>
                <p className="text-[11px] text-slate-400 font-semibold">{activeModuleLead?.role || 'Üye'}</p>
              </div>
            </div>

            <select
              value={activeModule.leadId}
              onChange={(e) => onUpdateField('leadId', e.target.value)}
              disabled={isReadOnly}
              className="bg-slate-50 dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 text-xs font-bold px-3 py-2 rounded-2xl text-slate-900 dark:text-white focus:outline-none disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
            >
              {people.filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Selector Card */}
        <div className="flex flex-col gap-3 p-5 bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl shadow-sm justify-center">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar size={13} className="text-indigo-500" /> Zaman Planlaması
          </span>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[10px] font-black text-slate-400 block mb-1">BAŞLANGIÇ</label>
              <input
                type="date"
                value={activeModule.startDate || ''}
                onChange={(e) => onUpdateField('startDate', e.target.value)}
                disabled={isReadOnly}
                className="text-xs font-black border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2 w-full bg-slate-50 dark:bg-slate-700/80 text-slate-900 dark:text-white disabled:opacity-75 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 block mb-1">BİTİŞ</label>
              <input
                type="date"
                value={activeModule.endDate || ''}
                onChange={(e) => onUpdateField('endDate', e.target.value)}
                disabled={isReadOnly}
                className="text-xs font-black border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2 w-full bg-slate-50 dark:bg-slate-700/80 text-slate-900 dark:text-white disabled:opacity-75 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Tags Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {activeRole !== 'Member' && activeRole !== 'Guest' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Milestone</label>
            <input
              type="text"
              value={activeModule.milestone || ''}
              onChange={(e) => onUpdateField('milestone', e.target.value)}
              disabled={isReadOnly}
              placeholder="Milestone adı girin"
              className="text-xs font-black border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-75 disabled:cursor-not-allowed"
            />
          </div>
        )}
        <div className={`flex flex-col gap-1.5 ${activeRole === 'Member' || activeRole === 'Guest' ? 'col-span-2' : ''}`}>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Feature Grubu</label>
          <input
            type="text"
            value={activeModule.feature || ''}
            onChange={(e) => onUpdateField('feature', e.target.value)}
            disabled={isReadOnly}
            placeholder="Özellik grubu girin"
            className="text-xs font-black border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-75 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* High-Tech Analytics Progress Card */}
      <div className="bg-slate-900 dark:bg-slate-950 p-6 border border-slate-800 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-6 shadow-xl text-white">
        <div className="space-y-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            <h4 className="text-xs font-black tracking-wider uppercase text-slate-300">Epic Görev Durum İstatistiği</h4>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-1">
            <div className="bg-slate-800/80 px-4 py-3 rounded-2xl border border-slate-700/60">
              <p className="text-[10px] font-black text-slate-400">YAPILACAK</p>
              <p className="text-xl font-black text-slate-200 mt-1">{todoCount}</p>
            </div>
            <div className="bg-blue-500/10 px-4 py-3 rounded-2xl border border-blue-500/30">
              <p className="text-[10px] font-black text-blue-400">DEVAM EDEN</p>
              <p className="text-xl font-black text-blue-400 mt-1">{inProgressCount}</p>
            </div>
            <div className="bg-emerald-500/10 px-4 py-3 rounded-2xl border border-emerald-500/30">
              <p className="text-[10px] font-black text-emerald-400">TAMAMLANAN</p>
              <p className="text-xl font-black text-emerald-400 mt-1">{doneCount}</p>
            </div>
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
            {/* Background Track */}
            <circle
              cx="48"
              cy="48"
              r="38"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="7"
              fill="none"
            />
            {/* Progress Arc */}
            <circle
              cx="48"
              cy="48"
              r="38"
              stroke="url(#epicGaugeGrad)"
              strokeWidth="7"
              fill="none"
              strokeDasharray={2 * Math.PI * 38}
              strokeDashoffset={2 * Math.PI * 38 * (1 - Math.min(Math.max(progress, 0), 100) / 100)}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="epicGaugeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute font-black text-base text-indigo-400 dark:text-indigo-300 tracking-tight">
            %{progress}
          </span>
        </div>
      </div>

    </div>
  );
}

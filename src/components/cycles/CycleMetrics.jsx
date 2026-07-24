import React from 'react';
import { Calendar, Trash2, Play, CheckCircle2, Lock, Zap } from 'lucide-react';

export default function CycleMetrics({
  selectedCycle,
  activeRole,
  completedTasks,
  totalTasks,
  remainingTasks,
  overdueTasks,
  completionPercentage,
  onStartCycle,
  onCompleteCycle,
  onPointsChange,
  onDeleteCycle,
  hasActiveSprint = false,
  activeSprintName = ''
}) {
  const canManage = activeRole === 'Admin' || activeRole === 'Project Manager';
  const isCurrentCycleActive = selectedCycle.status === 'active';
  const isCurrentCycleCompleted = selectedCycle.status === 'completed';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden text-left">
      {/* Background Radial Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className={`text-[10px] font-black px-3 py-1 rounded-xl uppercase tracking-wider border ${
              isCurrentCycleActive
                ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30 animate-pulse'
                : isCurrentCycleCompleted
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
            }`}>
              {isCurrentCycleActive ? '⚡ AKTİF SPRINT' : isCurrentCycleCompleted ? '✓ TAMAMLANDI' : '⏳ GELECEK SPRINT'}
            </span>

            <span className="text-xs text-slate-400 font-extrabold flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 px-3 py-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
              <Calendar size={13} className="text-slate-400" />
              {new Date(selectedCycle.startDate).toLocaleDateString('tr-TR')} - {new Date(selectedCycle.endDate).toLocaleDateString('tr-TR')}
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
            {selectedCycle.name}
          </h3>
          {selectedCycle.goal && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
              Hedef: {selectedCycle.goal}
            </p>
          )}
        </div>

        {/* Action Controls & Sprint Management Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Target Points Input */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-2xl">
            <Zap size={13} className="text-amber-500 shrink-0" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">HEDEF:</span>
            <input
              type="number"
              value={selectedCycle.targetPoints || 0}
              onChange={(e) => onPointsChange(e.target.value)}
              className="w-10 text-xs font-black text-center bg-transparent text-slate-900 dark:text-white outline-none disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={!canManage}
            />
            <span className="text-[10px] font-black text-slate-400">Puan</span>
          </div>

          {/* Strict Agile Sprint Lifecycle Action Button */}
          {canManage && (
            <>
              {isCurrentCycleActive ? (
                <button
                  type="button"
                  onClick={onCompleteCycle}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black shadow-lg shadow-emerald-600/20 hover:scale-105 transition-all cursor-pointer"
                  title="Aktif Sprint'i Tamamla ve Kapat"
                >
                  <CheckCircle2 size={15} />
                  <span>Sprint'i Tamamla</span>
                </button>
              ) : isCurrentCycleCompleted ? (
                <div className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-2xl text-xs font-black">
                  <CheckCircle2 size={15} />
                  <span>Tamamlandı</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onStartCycle}
                  disabled={hasActiveSprint}
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black transition-all ${
                    hasActiveSprint
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-80'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 hover:scale-105 cursor-pointer'
                  }`}
                  title={
                    hasActiveSprint
                      ? `Şu anda "${activeSprintName}" sprinti aktif. Yenisini başlatmak için önce aktifi tamamlamalısınız.`
                      : 'Sprint\'i Başlat'
                  }
                >
                  {hasActiveSprint ? <Lock size={14} /> : <Play size={14} className="fill-current" />}
                  <span>{hasActiveSprint ? 'Sprint Başlatılamaz' : 'Sprint\'i Başlat'}</span>
                </button>
              )}
            </>
          )}

          {/* Delete Sprint Button */}
          {canManage && (
            <button
              type="button"
              onClick={onDeleteCycle}
              className="p-2 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 border border-rose-500/20 rounded-2xl transition-all cursor-pointer"
              title="Döngüyü Sil"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center text-xs font-black mb-2">
          <span className="text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">Tamamlanma Oranı</span>
          <span className="text-indigo-600 dark:text-indigo-400">
            {completedTasks} / {totalTasks} Görev tamamlandı ({completionPercentage}%)
          </span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full transition-all duration-500 shadow-md"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-3.5 rounded-2xl">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Toplam İş</span>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-1">{totalTasks}</p>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-2xl">
          <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Tamamlanan</span>
          <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">{completedTasks}</p>
        </div>
        <div className="bg-cyan-500/10 border border-cyan-500/20 p-3.5 rounded-2xl">
          <span className="text-[10px] font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Kalan İş</span>
          <p className="text-lg font-black text-cyan-600 dark:text-cyan-400 mt-1">{remainingTasks}</p>
        </div>
        <div className="bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-2xl">
          <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider">Geciken İş</span>
          <p className="text-lg font-black text-rose-600 dark:text-rose-400 mt-1">{overdueTasks || 0}</p>
        </div>
      </div>
    </div>
  );
}

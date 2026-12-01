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

  const statusMeta = isCurrentCycleActive
    ? { label: 'Aktif Sprint', dot: 'bg-indigo-500', text: 'text-indigo-600 dark:text-indigo-400' }
    : isCurrentCycleCompleted
      ? { label: 'Tamamlandı', dot: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' }
      : { label: 'Planlanan', dot: 'bg-slate-400', text: 'text-slate-500 dark:text-slate-400' };

  return (
    <div className="space-y-4 text-left">
      {/* Top Info + Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {selectedCycle.name}
            </h2>
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
              {statusMeta.label}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 inline-flex items-center gap-1 tabular-nums">
              <Calendar size={12} />
              {selectedCycle.startDate ? new Date(selectedCycle.startDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '-'}
              {' – '}
              {selectedCycle.endDate ? new Date(selectedCycle.endDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
            </span>
          </div>
          {selectedCycle.goal && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hedef: {selectedCycle.goal}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 px-2.5 py-1.5 rounded-lg">
            <Zap size={12} className="text-amber-500 shrink-0" />
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Hedef:</span>
            <input
              type="number"
              value={selectedCycle.targetPoints || 0}
              onChange={(e) => onPointsChange(e.target.value)}
              className="w-11 text-xs font-semibold text-center bg-transparent text-slate-900 dark:text-white outline-none tabular-nums disabled:opacity-60"
              disabled={!canManage}
            />
            <span className="text-[11px] text-slate-400">puan</span>
          </div>

          {canManage && (
            isCurrentCycleActive ? (
              <button
                type="button"
                onClick={onCompleteCycle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer border-0"
              >
                <CheckCircle2 size={14} />
                <span>Sprint'i Tamamla</span>
              </button>
            ) : isCurrentCycleCompleted ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 rounded-lg text-xs font-medium">
                <CheckCircle2 size={14} />
                <span>Tamamlandı</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onStartCycle}
                disabled={hasActiveSprint}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border-0 ${
                  hasActiveSprint
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                }`}
                title={
                  hasActiveSprint
                    ? `"${activeSprintName}" aktifken yeni sprint başlatılamaz.`
                    : 'Sprint\'i Başlat'
                }
              >
                {hasActiveSprint ? <Lock size={13} /> : <Play size={13} />}
                <span>{hasActiveSprint ? 'Aktif Sprint Var' : 'Sprint\'i Başlat'}</span>
              </button>
            )
          )}

          {canManage && (
            <button
              type="button"
              onClick={onDeleteCycle}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-slate-200/80 dark:border-slate-800 rounded-lg transition-colors cursor-pointer bg-transparent"
              title="Sprint'i Sil"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Slim Progress Bar + Horizontal KPI Strip */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            %{completionPercentage} ({completedTasks}/{totalTasks})
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-slate-200/80 dark:border-slate-800/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80">
          <div className="py-2.5 sm:px-4 first:sm:pl-0">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Toplam Görev</span>
            <span className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">{totalTasks}</span>
          </div>
          <div className="py-2.5 sm:px-4">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Tamamlanan</span>
            <span className="text-lg font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{completedTasks}</span>
          </div>
          <div className="py-2.5 sm:px-4">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Kalan</span>
            <span className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">{remainingTasks}</span>
          </div>
          <div className="py-2.5 sm:px-4 last:sm:pr-0">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Geciken</span>
            <span className={`text-lg font-semibold tabular-nums ${overdueTasks > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {overdueTasks || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

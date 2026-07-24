import React, { useState, useMemo } from 'react';
import { Calendar, Check, X, Unlink, Layers, Clock, Zap } from 'lucide-react';
import { getDynamicTimeHorizon, getDynamicBarPosition } from '../../utils/moduleUtils';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function ModuleTimeline({
  projectModules = [],
  activeModule = null,
  people = [],
  activeRole,
  isDetailDrawerOpen,
  activeModuleTasks = [],
  onSelectModuleId,
  onSetIsDetailDrawerOpen,
  onUpdateField,
  onToggleTask,
  onUnlinkTask,
  calculateModuleProgress
}) {
  const [timeframe, setTimeframe] = useState('6months'); // '6months' or 'year'

  useBodyScrollLock(isDetailDrawerOpen && !!activeModule);

  // Dynamic time horizon calculation based on modules & selected timeframe
  const horizon = useMemo(() => {
    return getDynamicTimeHorizon(projectModules, timeframe);
  }, [projectModules, timeframe]);

  // Compute "Today" indicator line position
  const todayPosition = useMemo(() => {
    const today = new Date();
    if (today < horizon.start || today > horizon.end) return null;
    const daysFromStart = (today - horizon.start) / (1000 * 60 * 60 * 24);
    const leftPct = (daysFromStart / horizon.totalDays) * 100;
    return `${Math.max(0, Math.min(100, leftPct))}%`;
  }, [horizon]);

  return (
    <div className="flex flex-col gap-5 text-left">

      {/* Top Toolbar: Timeframe Zoom & Overview Summary */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
            <Calendar size={15} className="text-indigo-500" />
            <span>Stratejik Yol Haritası (Roadmap & Gantt)</span>
          </h3>
          <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
            Epiklerin zaman çizelgesi üzerindeki dağılımı, zaman dilimleri ve tamamlanma ilerlemeleri.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
          <button
            type="button"
            onClick={() => setTimeframe('6months')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${timeframe === '6months'
              ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            6 Aylık Dönem
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('year')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${timeframe === 'year'
              ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
          >
            Tüm Yıl
          </button>
        </div>
      </div>

      {/* Main Roadmap Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 overflow-x-auto flex flex-col relative select-none">

        {/* Dynamic Month Header Bar */}
        <div className="flex min-w-[980px] border-b border-slate-200 dark:border-slate-800 pb-3.5 font-extrabold text-[11px] text-slate-500 dark:text-slate-400 mb-4 sticky top-0 bg-white dark:bg-slate-900 z-10">

          <div className="w-[340px] px-3 flex items-center gap-2 uppercase tracking-wider text-indigo-600 dark:text-indigo-400 shrink-0">
            <Layers size={15} />
            <span>Epic / Modüller ({projectModules.length})</span>
          </div>

          <div className="flex-1 relative flex">
            {horizon.months.map((m, idx) => {
              const monthName = m.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
              return (
                <div
                  key={idx}
                  className="flex-1 text-center border-r border-slate-100 dark:border-slate-800 uppercase tracking-wider text-[10px] font-black text-slate-400 dark:text-slate-500 truncate px-1"
                >
                  {monthName}
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Rows with Vertical Grid Lines */}
        <div className="flex flex-col gap-3 min-w-[980px] relative min-h-[380px]">

          {/* Background Grid Lines & Today Indicator */}
          <div className="absolute inset-0 flex pointer-events-none z-0">
            <div className="w-[340px] h-full shrink-0"></div>
            <div className="flex-1 relative flex h-full">
              {horizon.months.map((_, idx) => (
                <div key={idx} className="flex-1 h-full border-r border-slate-100/80 dark:border-slate-800/60" />
              ))}

              {/* Today Red Line Indicator */}
              {todayPosition && (
                <div
                  className="absolute top-0 bottom-0 w-[2px] bg-rose-500 z-20 shadow-[0_0_8px_rgba(244,63,94,0.8)]"
                  style={{ left: todayPosition }}
                >
                  <span className="absolute -top-3.5 -left-5 bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-md">
                    Bugün
                  </span>
                </div>
              )}
            </div>
          </div>

          {projectModules.length === 0 ? (
            <div className="py-20 text-center text-slate-400 z-10 flex flex-col items-center justify-center gap-2">
              <Layers size={36} className="text-slate-300 dark:text-slate-700" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Bu projede henüz Epic bulunmuyor.</p>
              <p className="text-[11px] text-slate-400">Yeni bir Epic ekleyerek yol haritanızı oluşturun.</p>
            </div>
          ) : (
            projectModules.map((mod) => {
              const progress = calculateModuleProgress(mod.id, mod.progress);
              const lead = people.find((p) => p.id === mod.leadId);
              const pos = getDynamicBarPosition(mod.startDate, mod.endDate, horizon);

              let barGradient = 'from-indigo-600 to-indigo-700';
              let shadowGlow = 'shadow-indigo-500/20';
              if (mod.status === 'Completed') {
                barGradient = 'from-emerald-600 to-teal-700';
                shadowGlow = 'shadow-emerald-500/20';
              } else if (mod.status === 'Planned') {
                barGradient = 'from-slate-600 to-slate-700';
                shadowGlow = 'shadow-slate-500/20';
              }

              const isSelected = activeModule && activeModule.id === mod.id;

              return (
                <div
                  key={mod.id}
                  className={`flex items-center py-2 px-2 z-10 rounded-2xl transition-all ${isSelected
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 shadow-xs'
                    : 'border border-transparent hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                    }`}
                >

                  {/* Left Epic Info Column */}
                  <div
                    onClick={() => {
                      onSelectModuleId(mod.id);
                      onSetIsDetailDrawerOpen(true);
                    }}
                    className="w-[340px] pr-4 pl-2 flex items-center justify-between cursor-pointer group shrink-0"
                  >
                    <div className="truncate flex-1 pr-2">
                      <h4 className={`text-xs font-black transition-colors truncate ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-100 group-hover:text-indigo-600'
                        }`}>
                        {mod.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-[9px] font-extrabold text-slate-400 uppercase truncate bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          {mod.milestone || 'Milestone Yok'}
                        </span>
                        {mod.startDate && mod.endDate && (
                          <span className="text-[9px] font-bold text-slate-400 flex items-center gap-0.5">
                            <Clock size={10} />
                            {new Date(mod.startDate).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })} - {new Date(mod.endDate).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Lead & Progress Badge */}
                    <div className="flex items-center gap-2 shrink-0">
                      {lead && (
                        <img
                          src={lead.avatar}
                          className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-2xs"
                          title={lead.name}
                          alt={lead.name}
                        />
                      )}
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-xl border ${progress === 100
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300'
                        }`}>
                        %{progress}
                      </span>
                    </div>
                  </div>

                  {/* Right Timeline Bar Track */}
                  <div className="flex-1 relative h-9 flex items-center">

                    <div
                      onClick={() => {
                        onSelectModuleId(mod.id);
                        onSetIsDetailDrawerOpen(true);
                      }}
                      className={`absolute h-8 rounded-xl bg-gradient-to-r ${barGradient} ${shadowGlow} shadow-md cursor-pointer hover:scale-[1.01] transition-all flex items-center px-3.5 justify-between overflow-hidden group border border-white/20`}
                      style={{
                        left: pos.left,
                        width: pos.width,
                        minWidth: '150px' // Generous minWidth so title is NEVER clipped by rounded corners!
                      }}
                      title={`${mod.name} (%${progress} Tamamlandı)`}
                    >
                      {/* Inner Progress Fill Overlay */}
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-white/20 pointer-events-none transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />

                      <span className="text-[11px] font-black text-white z-10 truncate drop-shadow-sm select-none pr-2">
                        {mod.name}
                      </span>

                      <span className="text-[10px] font-extrabold text-white/95 bg-black/20 px-2 py-0.5 rounded-lg z-10 drop-shadow-sm flex items-center gap-1 select-none shrink-0">
                        %{progress}
                        {progress === 100 && <Check size={11} className="stroke-[3]" />}
                      </span>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Side Drawer for Active Module Tasks */}
      {isDetailDrawerOpen && activeModule && (
        <>
          {/* Blurred Backdrop */}
          <div
            onClick={() => onSetIsDetailDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/15 backdrop-blur-xs z-[240] animate-in fade-in duration-200"
          />

          {/* Side Drawer Panel */}
          <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white dark:bg-slate-900 shadow-2xl z-[250] flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-200 text-left">

            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-xl border border-indigo-500/30 uppercase tracking-wider">
                  Epic Detayları
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSetIsDetailDrawerOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200/50 transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar flex-1 space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white leading-snug">
                  {activeModule.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">
                  {activeModule.desc || 'Açıklama girilmemiş.'}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Bağlı İş Öğeleri ({activeModuleTasks.length})</span>
                  <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold">
                    %{calculateModuleProgress(activeModule.id, activeModule.progress)} Tamamlandı
                  </span>
                </h4>

                {activeModuleTasks.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl text-slate-400 text-xs font-semibold">
                    Bu Epic'e bağlı görev bulunmuyor.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {activeModuleTasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleTask(t.id, t.status)}
                            className={`w-4 h-4 rounded-md border flex items-center justify-center cursor-pointer ${t.status === 'done' ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'
                              }`}
                          >
                            {t.status === 'done' && <Check size={12} className="stroke-[3]" />}
                          </button>
                          <span className={`font-bold truncate ${t.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {t.title}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUnlinkTask(t.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                          title="Epic'ten Çıkar"
                        >
                          <Unlink size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
}

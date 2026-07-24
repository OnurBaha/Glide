import React from 'react';
import {
  ChevronDown, ChevronRight, Calendar, Info, Layers, Flag, Sparkles, CheckCircle2
} from 'lucide-react';
import { statusColors, statusTranslations } from '../../utils/moduleUtils';

export default function ModuleSidebar({
  groupedModules = {},
  expandedGroups = {},
  activeModule = null,
  people = [],
  workItems = [],
  groupBy = 'milestone',
  selectedModuleId,
  onSelectModuleId,
  onToggleGroupExpand,
  getGroupStats,
  calculateModuleProgress
}) {
  return (
    <div className="lg:col-span-4 flex flex-col gap-5 text-left">
      {Object.keys(groupedModules).length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400">
          <Info className="mx-auto mb-2 text-slate-400" size={28} />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Epic Bulunamadı.</p>
          <p className="text-xs font-semibold text-slate-400 mt-1">Aramayı temizlemeyi veya yeni bir Epic oluşturmayı deneyin.</p>
        </div>
      ) : (
        Object.keys(groupedModules).map((groupName) => {
          const groupMods = groupedModules[groupName];
          const stats = getGroupStats(groupMods);
          const isExpanded = expandedGroups[groupName] !== false;

          // Distinct visual identity for Milestone vs Feature vs Status
          let groupIcon = <Layers size={14} className="text-indigo-500" />;
          let groupBadgeStyle = "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20";
          let groupCategoryLabel = "MODÜL GRUBU";

          if (groupBy === 'milestone') {
            groupIcon = <Flag size={14} className="text-amber-500" />;
            groupBadgeStyle = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
            groupCategoryLabel = "KİLOMETRE TAŞI";
          } else if (groupBy === 'feature') {
            groupIcon = <Sparkles size={14} className="text-purple-500" />;
            groupBadgeStyle = "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30";
            groupCategoryLabel = "ÖZELLİK ALANI";
          } else if (groupBy === 'status') {
            groupIcon = <CheckCircle2 size={14} className="text-emerald-500" />;
            groupBadgeStyle = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
            groupCategoryLabel = "DURUM FAZI";
          }

          return (
            <div key={groupName} className="flex flex-col gap-3 bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-4.5 rounded-3xl shadow-sm">
              
              {/* Single-Line Perfectly Aligned Group Accordion Header */}
              <button
                type="button"
                onClick={() => onToggleGroupExpand(groupName)}
                className="flex items-center justify-between p-1 text-left font-black text-slate-900 dark:text-white hover:text-indigo-600 transition-colors cursor-pointer w-full gap-2 overflow-hidden"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {isExpanded ? (
                    <ChevronDown size={18} className="text-indigo-500 shrink-0" />
                  ) : (
                    <ChevronRight size={18} className="text-slate-400 shrink-0" />
                  )}
                  
                  <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700">
                    {groupCategoryLabel}
                  </span>

                  <div className="flex items-center gap-1.5 min-w-0 font-extrabold text-xs text-slate-800 dark:text-slate-100 truncate">
                    <span className="shrink-0">{groupIcon}</span>
                    <span className="truncate uppercase tracking-wider">{groupName}</span>
                  </div>

                  <span className={`text-[10px] border px-2 py-0.5 rounded-full font-black shrink-0 ${groupBadgeStyle}`}>
                    {stats.count} Epic
                  </span>
                </div>

                <span className="text-[11px] text-slate-400 font-bold shrink-0 text-right whitespace-nowrap ml-2">
                  Ort: <span className="font-black text-indigo-600 dark:text-indigo-400">%{stats.avgProgress}</span>
                </span>
              </button>

              {/* Group Cards List */}
              {isExpanded && (
                <div className="flex flex-col gap-3.5 pt-1">
                  {groupMods.map((mod) => {
                    const progress = calculateModuleProgress(mod.id, mod.progress);
                    const isActive = activeModule && activeModule.id === mod.id;

                    return (
                      <div
                        key={mod.id}
                        onClick={() => onSelectModuleId(mod.id)}
                        className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col gap-3.5 relative overflow-hidden ${
                          isActive
                            ? 'bg-white dark:bg-slate-800 border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-4 ring-indigo-500/10 scale-[1.01]'
                            : 'bg-white/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 hover:shadow-md'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className={`text-sm font-black leading-snug ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-slate-100'}`}>
                              {mod.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-xl border ${
                                mod.status === 'Completed'
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                                  : mod.status === 'In Progress'
                                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                                  : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
                              }`}>
                                {statusTranslations[mod.status] || mod.status}
                              </span>

                              {mod.startDate && mod.endDate && (
                                <span className="text-[10px] text-slate-400 font-extrabold flex items-center gap-1">
                                  <Calendar size={11} className="text-slate-400" />
                                  {new Date(mod.startDate).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })} - {new Date(mod.endDate).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })}
                                </span>
                              )}
                            </div>
                          </div>

                          <ChevronRight size={18} className={`shrink-0 transition-transform ${isActive ? 'text-indigo-500 translate-x-1' : 'text-slate-300'}`} />
                        </div>

                        {/* Progress Bar */}
                        <div className="flex items-center gap-3 pt-1">
                          <div className="flex-1 bg-slate-100 dark:bg-slate-700/60 h-2 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 shrink-0">%{progress}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

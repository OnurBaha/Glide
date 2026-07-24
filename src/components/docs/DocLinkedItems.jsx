import React from 'react';
import { Link2, Plus, X } from 'lucide-react';

export default function DocLinkedItems({
  activeDoc,
  workItems = [],
  projects = [],
  autoDetectedTasks = [],
  showLinkTaskDropdown,
  setShowLinkTaskDropdown,
  onLinkTask,
  onUnlinkTask
}) {
  if (!activeDoc) return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 text-center text-slate-400 h-full min-h-[340px] flex items-center justify-center">
      <p className="text-xs font-semibold italic">İş öğelerini görmek için bir belge seçin.</p>
    </div>
  );

  const linkedWorkItemIds = activeDoc.linkedWorkItemIds || [];

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 text-left flex flex-col justify-between h-full min-h-[340px]">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Link2 size={16} className="text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-xs font-black text-slate-900 dark:text-white tracking-wider uppercase">
            Bağlantılı İş Öğeleri
          </h3>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLinkTaskDropdown(!showLinkTaskDropdown)}
            className="text-xs font-extrabold bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
          >
            <Plus size={13} />
            <span>İliştir</span>
          </button>

          {showLinkTaskDropdown && (
            <div className="absolute right-0 top-9 z-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl rounded-2xl w-64 py-1.5 max-h-56 overflow-y-auto">
              <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Görev Seç
              </div>
              {workItems
                .filter(
                  (item) =>
                    item.projectId === activeDoc.projectId &&
                    !linkedWorkItemIds.includes(item.id)
                )
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onLinkTask(item.id)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer border-none bg-transparent"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {item.title}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0 font-bold">
                      #{item.id}
                    </span>
                  </button>
                ))}
              {workItems.filter(
                (item) =>
                  item.projectId === activeDoc.projectId &&
                  !linkedWorkItemIds.includes(item.id)
              ).length === 0 && (
                <div className="px-3 py-4 text-xs text-slate-400 font-medium italic text-center">
                  İliştirilecek başka görev yok.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {(linkedWorkItemIds.length > 0 || autoDetectedTasks.length > 0) ? (
          <div className="flex flex-col gap-2.5">
            {linkedWorkItemIds.map((id) => {
              const task = workItems.find((w) => w.id === id);
              if (!task) return null;
              return (
                <div
                  key={id}
                  className="p-3 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2 text-left group transition-all"
                >
                  <div className="truncate min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold">
                        #{id}
                      </span>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-black border ${
                          task.priority === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                            : task.priority === 'MEDIUM'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                              : 'bg-slate-200/60 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {task.priority || 'MEDIUM'}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          task.status === 'todo'
                            ? 'bg-cyan-500'
                            : task.status === 'in_progress'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate block">
                      {task.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnlinkTask(id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors p-1.5 rounded-lg cursor-pointer bg-transparent border-none shrink-0"
                    title="Bağlantıyı Kopar"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}

            {autoDetectedTasks
              .filter((task) => !linkedWorkItemIds.includes(task.id))
              .map((task) => (
                <div
                  key={task.id}
                  className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 flex items-center justify-between gap-2 text-left"
                  title="İçerikten otomatik algılandı"
                >
                  <div className="truncate min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400 font-extrabold">
                        #{task.id}
                      </span>
                      <span className="text-[9px] bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/20 font-black uppercase">
                        Metinde Geçiyor
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate block">
                      {task.title}
                    </span>
                  </div>
                  <span className="text-[9px] text-cyan-600 dark:text-cyan-400 font-black pr-1">OTO</span>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 font-medium italic text-center py-4">
            Henüz bağlantılı bir iş öğesi eklenmemiş.
          </p>
        )}
      </div>
    </div>
  );
}
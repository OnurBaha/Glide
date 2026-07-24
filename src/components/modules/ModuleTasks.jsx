import React from 'react';
import { Unlink, Link2, Plus, CheckSquare } from 'lucide-react';

export default function ModuleTasks({
  activeModuleTasks = [],
  people = [],
  activeRole,
  backlogTaskIdToLink,
  quickTaskTitle,
  backlogTasks = [],
  onToggleTask,
  onUnlinkTask,
  onLinkBacklogTask,
  onQuickAddTaskSubmit,
  setBacklogTaskIdToLink,
  setQuickTaskTitle
}) {
  return (
    <div className="flex flex-col gap-4 text-left pt-2">
      <div className="flex justify-between items-center">
        <h4 className="text-xs font-black text-slate-900 dark:text-white tracking-wider uppercase flex items-center gap-1.5">
          <CheckSquare size={14} className="text-indigo-500" />
          <span>Bağlantılı İş Öğeleri ({activeModuleTasks.length})</span>
        </h4>
        <span className="text-[10px] font-bold text-slate-400">Görev seçerek durumu güncelle</span>
      </div>

      <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
        {activeModuleTasks.length === 0 ? (
          <div className="text-xs text-slate-400 font-bold text-center py-6 bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/60 rounded-2xl">
            Bu modüle henüz iş öğesi bağlanmamış.
          </div>
        ) : (
          activeModuleTasks.map((task) => {
            const assignee = people.find((p) => p.id === task.assigneeId);
            return (
              <div
                key={task.id}
                className={`flex items-center gap-3.5 p-4 bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl hover:border-indigo-500/50 transition-all shadow-2xs ${
                  task.status === 'done' ? 'bg-slate-50/50 dark:bg-slate-800/40 opacity-80' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={task.status === 'done'}
                  onChange={() => onToggleTask(task.id, task.status)}
                  disabled={activeRole !== 'Admin' && activeRole !== 'Project Manager'}
                  className={`w-4 h-4 rounded-md text-indigo-600 border-slate-300 focus:ring-indigo-500 ${
                    activeRole !== 'Admin' && activeRole !== 'Project Manager' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <span className={`text-xs font-black text-slate-900 dark:text-white block truncate ${task.status === 'done' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                    {task.title}
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg border ${
                      task.status === 'done'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                        : task.status === 'in_progress'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30'
                        : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
                    }`}>
                      {task.status === 'done' ? 'TAMAMLANDI' : task.status === 'in_progress' ? 'DEVAM EDİYOR' : 'YAPILACAK'}
                    </span>
                    {assignee && (
                      <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                        <img src={assignee.avatar} className="w-4 h-4 rounded-full object-cover ring-1 ring-slate-200" alt="" />
                        {assignee.name}
                      </span>
                    )}
                  </div>
                </div>
                {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
                  <button
                    type="button"
                    onClick={() => onUnlinkTask(task.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors p-1.5 bg-transparent border-none cursor-pointer rounded-xl hover:bg-rose-500/10"
                    title="Bağlantıyı Kaldır"
                  >
                    <Unlink size={14} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
        <div className="flex flex-col gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
          <form onSubmit={onLinkBacklogTask} className="flex gap-2 flex-wrap sm:flex-nowrap">
            <select
              value={backlogTaskIdToLink}
              onChange={(e) => setBacklogTaskIdToLink(e.target.value)}
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold px-3.5 py-2.5 outline-none text-slate-900 dark:text-white"
            >
              <option value="">Boştaki görevlerden bağla...</option>
              {backlogTasks.map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">{t.title} ({t.status === 'done' ? 'Tamamlandı' : 'Yapılacak'})</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!backlogTaskIdToLink}
              className="px-4 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 rounded-2xl text-xs font-black transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Link2 size={14} />
              <span>Bağla</span>
            </button>
          </form>

          <form onSubmit={onQuickAddTaskSubmit} className="flex gap-2 flex-wrap sm:flex-nowrap">
            <input
              type="text"
              value={quickTaskTitle}
              onChange={(e) => setQuickTaskTitle(e.target.value)}
              placeholder="Hızlı yeni görev ekle..."
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold px-3.5 py-2.5 outline-none text-slate-900 dark:text-white placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={!quickTaskTitle.trim()}
              className="px-4 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 text-white rounded-2xl text-xs font-black transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 border-none cursor-pointer shrink-0 shadow-md"
            >
              <Plus size={14} />
              <span>Ekle</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

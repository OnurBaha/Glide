import React from 'react';
import { Plus } from 'lucide-react';

export default function CycleSelector({
  projects = [],
  selectedProjectId,
  onProjectChange,
  activeRole,
  onCreateTrigger
}) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80 text-left">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Sprintler & Döngüler
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Sprint döngülerini yönetin, backlog görevlerini planlayın ve ilerlemeyi izleyin.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
        <select
          value={selectedProjectId}
          onChange={onProjectChange}
          className="text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500 cursor-pointer"
        >
          {projects.map((proj) => (
            <option key={proj.id} value={proj.id} className="bg-white dark:bg-slate-900">
              {proj.name}
            </option>
          ))}
        </select>

        {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
          <button
            type="button"
            onClick={onCreateTrigger}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer border-0 whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            <span>Yeni Sprint</span>
          </button>
        )}
      </div>
    </div>
  );
}

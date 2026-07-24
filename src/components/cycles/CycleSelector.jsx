import React from 'react';
import { Plus, FolderKanban } from 'lucide-react';

export default function CycleSelector({
  projects = [],
  selectedProjectId,
  onProjectChange,
  activeRole,
  onCreateTrigger
}) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-200/80 dark:border-slate-800 text-left">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
          <FolderKanban className="text-sky-500" size={24} />
          <span>Döngüler & Sprintler</span>
        </h2>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Sprintlerinizi koordine edin, iş yükünü planlayın ve tamamlanma grafiklerini izleyin.
        </p>
      </div>
      
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        
        {/* Solid High-Contrast Project Selector */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider shrink-0">PROJE:</span>
          <select
            value={selectedProjectId}
            onChange={onProjectChange}
            className="text-xs font-black text-slate-900 dark:text-white bg-transparent border-none outline-none cursor-pointer pr-2 focus:ring-0"
          >
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">
                {proj.name}
              </option>
            ))}
          </select>
        </div>

        {/* High-Contrast Vibrant Create Sprint Button */}
        {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
          <button 
            type="button"
            onClick={onCreateTrigger} 
            className="px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 text-white font-extrabold text-xs rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer border-none flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus size={16} />
            <span>Döngü Oluştur</span>
          </button>
        )}
      </div>
    </div>
  );
}

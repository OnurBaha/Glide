import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getStatusBadge, calculateProgress } from '../../utils/projectUtils';

export default function ProjectTable({ projects = [], people = [], workItems = [], onOpenDetails }) {
  return (
    <div className="w-full overflow-x-auto border-y border-slate-200/80 dark:border-slate-800/80">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            <th className="py-2.5 pr-4 font-medium">Proje</th>
            <th className="py-2.5 px-4 font-medium">Durum</th>
            <th className="py-2.5 px-4 font-medium">Sorumlu</th>
            <th className="py-2.5 px-4 font-medium">İlerleme</th>
            <th className="py-2.5 px-4 font-medium">Bitiş Tarihi</th>
            <th className="py-2.5 pl-4 font-medium text-right">Detay</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {projects.map((project) => {
            const owner = people.find((p) => p.id === project.ownerId) || people[0];
            const progress = calculateProgress(project.id, workItems);

            return (
              <tr
                key={project.id}
                onClick={() => onOpenDetails(project.id)}
                className="group hover:bg-slate-50/90 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
              >
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-7 h-7 rounded-lg text-white flex items-center justify-center font-semibold text-xs shrink-0"
                      style={{ backgroundColor: project.color || '#4f46e5' }}
                    >
                      {project.icon || project.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-[13px] font-medium text-slate-900 dark:text-slate-100 block group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {project.name}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                        {project.org || 'Marmara Tech Hub'}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">{getStatusBadge(project.status)}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {owner?.avatar ? (
                      <img src={owner.avatar} alt={owner.name} className="w-5 h-5 rounded-full object-cover" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[9px] font-semibold flex items-center justify-center">
                        {owner?.name?.charAt(0) || '?'}
                      </div>
                    )}
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {owner?.name || 'Atanmamış'}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 min-w-[140px]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-24 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: project.color || '#4f46e5'
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                      %{progress}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {project.dueDate
                    ? new Date(project.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
                    : 'Süresiz'}
                </td>
                <td className="py-3 pl-4 text-right">
                  <ChevronRight size={14} className="inline text-slate-400 group-hover:text-indigo-500 transition-colors" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

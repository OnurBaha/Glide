import React from 'react';
import { Calendar, Users, CheckCircle2 } from 'lucide-react';
import { getStatusBadge, calculateProgress } from '../../utils/projectUtils';

export default function ProjectCard({ project, people = [], workItems = [], onOpenDetails }) {
  const owner = people.find((p) => p.id === project.ownerId) || people[0];
  const progress = calculateProgress(project.id, workItems);
  const projectTasks = workItems.filter((t) => t.projectId === project.id);
  const completedTasks = projectTasks.filter((t) => t.status === 'done').length;

  return (
    <div
      onClick={() => onOpenDetails(project.id)}
      className="group bg-white dark:bg-[#11141c] rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer flex flex-col justify-between min-h-[200px] text-left transition-colors"
    >
      <div>
        <div className="flex justify-between items-start gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-semibold text-sm shrink-0"
              style={{ backgroundColor: project.color || '#4f46e5' }}
            >
              {project.icon || project.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight truncate">
                {project.name}
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                {project.org || 'Marmara Tech Hub'}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            {getStatusBadge(project.status)}
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
          {project.desc || 'Proje açıklaması belirtilmemiş.'}
        </p>
      </div>

      <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1.5 text-[11px]">
            <span className="text-slate-400 dark:text-slate-500">İlerleme</span>
            <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">%{progress}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                backgroundColor: project.color || '#4f46e5'
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            {owner?.avatar ? (
              <img
                src={owner.avatar}
                alt={owner.name}
                className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[9px] font-semibold flex items-center justify-center">
                {owner?.name?.charAt(0) || 'U'}
              </div>
            )}
            <span className="truncate font-medium text-slate-600 dark:text-slate-300">
              {owner?.name || 'Sorumlu Yok'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 size={12} className="text-emerald-500" />
              {completedTasks}/{projectTasks.length}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users size={12} className="text-slate-400" />
              {project.members?.length || 1}
            </span>
            {project.dueDate && (
              <span className="hidden sm:inline-flex items-center gap-1">
                <Calendar size={12} className="text-slate-400" />
                {new Date(project.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

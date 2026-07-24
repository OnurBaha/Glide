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
      className="world-card p-6 hover:-translate-y-1.5 hover:shadow-xl cursor-pointer flex flex-col justify-between group min-h-[240px] text-left transition-all duration-300 relative border border-slate-200/80 dark:border-slate-800"
    >
      <div>
        {/* Card Header Title & Badge */}
        <div className="flex justify-between items-start mb-4 gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl text-white flex items-center justify-center font-black text-xl shadow-md group-hover:scale-110 transition-all duration-300 shrink-0"
              style={{ backgroundColor: project.color || '#0ea5e9' }}
            >
              {project.icon || project.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight truncate">
                {project.name}
              </h3>
              <p className="text-[11px] text-slate-400 font-semibold mt-0.5">{project.org || 'Marmara Tech Hub'}</p>
            </div>
          </div>
          <div className="shrink-0">
            {getStatusBadge(project.status)}
          </div>
        </div>

        {/* Card Description */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium mb-5 line-clamp-2">
          {project.desc || 'Proje açıklaması belirtilmemiş.'}
        </p>
      </div>

      {/* Card Footer Details */}
      <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex flex-col gap-3">
        
        {/* Owner & Date Info */}
        <div className="flex justify-between items-center text-xs text-slate-400">
          <div className="flex items-center gap-2">
            {owner?.avatar ? (
              <img src={owner.avatar} alt={owner.name} className="w-5 h-5 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-500 text-[9px] font-black flex items-center justify-center">
                {owner?.name?.charAt(0) || 'U'}
              </div>
            )}
            <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{owner?.name || 'Sorumlu Yok'}</span>
          </div>

          <div className="flex items-center gap-1.5 font-semibold text-[11px]">
            <Calendar size={13} className="text-slate-400" />
            <span>{project.dueDate ? new Date(project.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : 'Süresiz'}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between items-center mb-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
            <span>İLERLEME</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-black text-xs">%{progress}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
            <div
              className="h-full rounded-full transition-all duration-500 shadow-xs"
              style={{
                width: `${progress}%`,
                backgroundColor: project.color || '#0ea5e9'
              }}
            />
          </div>
        </div>

        {/* Task & Member Count Footnote */}
        <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400 pt-1">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={13} className="text-emerald-500" /> {projectTasks.length} görev ({completedTasks} bitti)
          </span>
          <span className="flex items-center gap-1">
            <Users size={13} className="text-indigo-500" /> {project.members?.length || 1} üye
          </span>
        </div>
      </div>
    </div>
  );
}

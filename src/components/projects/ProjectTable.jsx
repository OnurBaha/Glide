import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getStatusBadge, calculateProgress } from '../../utils/projectUtils';

export default function ProjectTable({ projects = [], people = [], workItems = [], onOpenDetails }) {
  return (
    <div className="premium-card overflow-hidden !p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider">Proje</th>
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider">Durum</th>
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider">Sahibi</th>
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider">İlerleme</th>
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider">Bitiş Tarihi</th>
              <th className="px-6 py-4 text-[10px] font-bold text-brand-teal uppercase tracking-wider text-right">Detay</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => {
              const owner = people.find((p) => p.id === project.ownerId) || people[0];
              const progress = calculateProgress(project.id, workItems);

              return (
                <tr
                  key={project.id}
                  onClick={() => onOpenDetails(project.id)}
                  className="border-b border-slate-100/50 hover:bg-white/40 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold text-sm shadow-inner group-hover:scale-105 transition-all"
                        style={{ backgroundColor: project.color || '#0f4c5c' }}
                      >
                        {project.icon || project.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-brand-blue block group-hover:text-brand-teal transition-colors">
                          {project.name}
                        </span>
                        <span className="text-[9px] text-slate-400 block">{project.org}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(project.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {owner?.avatar ? (
                        <img src={owner.avatar} alt={owner.name} className="w-5 h-5 rounded-full object-cover" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-slate-200 text-[9px] font-bold flex items-center justify-center">
                          {owner?.name.charAt(0)}
                        </div>
                      )}
                      <span className="text-xs text-slate-600 font-semibold">{owner?.name || 'Sorumsuz'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 min-w-[120px]">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${progress}%`,
                            backgroundColor: project.color || '#0f4c5c'
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-500">%{progress}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {project.dueDate ? new Date(project.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Süresiz'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <ChevronRight size={14} className="inline text-slate-400 group-hover:text-brand-teal group-hover:translate-x-1 transition-all" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

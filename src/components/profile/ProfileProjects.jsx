import React from 'react';
import { Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileProjects({ userProjects }) {
  const navigate = useNavigate();

  return (
    <div className="premium-card">
      <h3 className="text-sm font-bold text-brand-blue tracking-wider uppercase mb-4 flex items-center gap-2">
        <Briefcase size={16} className="text-brand-teal" />
        Üyesi Olduğunuz Projeler
      </h3>

      {userProjects.length === 0 ? (
        <div className="text-center py-6">
          <span className="text-xs text-slate-400 font-medium">Kayıtlı herhangi bir proje üyeliği bulunamadı.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => navigate('/projeler', { state: { selectedProjectId: project.id } })}
              className="p-4 bg-slate-50/30 border border-white hover:border-slate-200 rounded-2xl flex flex-col justify-between hover:bg-white/80 transition-all duration-200 shadow-sm cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm"
                    style={{ backgroundColor: project.color }}
                  >
                    {project.icon}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-blue block">{project.name}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{project.org}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-3 leading-relaxed font-medium">
                  {project.desc}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 mt-4 pt-3 text-[10px] font-semibold text-slate-400">
                <span>Bitiş: {project.dueDate}</span>
                <span className="text-brand-teal font-bold uppercase">{project.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

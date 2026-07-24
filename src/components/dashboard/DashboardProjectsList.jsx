import React from 'react';
import { Layers } from 'lucide-react';
import CardHeader from './CardHeader';

export default function DashboardProjectsList({ projects = [], projectsHealth = [], people = [] }) {
  return (
    <div className="premium-card">
      <CardHeader
        icon={Layers}
        iconColor="bg-brand-blue"
        title="Erişiminiz Olan Paylaşılan Projeler"
        subtitle={`${projects.length} proje paylaşıldı`}
      />

      {projects.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400 font-sans">
          Erişiminiz olan paylaşılan proje bulunmamaktadır.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projectsHealth.map(proj => (
            <div key={proj.id} className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:shadow-sm transition-all duration-200 text-left flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-base shadow-sm font-sans" style={{ backgroundColor: proj.color }}>
                      {proj.name[0]}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-brand-blue font-sans">{proj.name}</h4>
                      <p className="text-[9px] text-slate-400 font-sans">{proj.org}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border font-sans ${proj.healthBg}`}>
                    {proj.health}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 font-light line-clamp-2 mb-3 leading-relaxed font-sans">
                  {proj.desc || 'Proje açıklaması girilmemiş.'}
                </p>
              </div>

              <div>
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1 font-sans">
                    <span>İlerleme Oranı</span>
                    <span className="text-brand-teal">%{proj.progress}</span>
                  </div>
                  <div className="w-full bg-slate-200/60 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-brand-teal h-full rounded-full transition-all duration-500" style={{ width: `${proj.progress}%` }}></div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                  <span className="font-sans">Hedef Tarih: {proj.dueDate || 'Belirtilmemiş'}</span>
                  <div className="flex -space-x-1.5 overflow-hidden">
                    {proj.members?.slice(0, 3).map((mId, idx) => {
                      const m = people.find(p => p.id === mId);
                      return m ? (
                        <img key={idx} className="inline-block h-5.5 w-5.5 rounded-full ring-2 ring-white object-cover" src={m.avatar || null} alt="" />
                      ) : null;
                    })}
                    {proj.members?.length > 3 && (
                      <span className="flex items-center justify-center h-5.5 w-5.5 rounded-full bg-slate-200 ring-2 ring-white text-[8px] font-bold text-slate-500 font-sans">
                        +{proj.members.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

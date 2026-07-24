import React from 'react';
import { Shield, Key, Briefcase, CheckCircle2 } from 'lucide-react';

export default function PeopleDetails({
  selectedUser,
  projects = [],
  rolesList = [],
  activeRole,
  currentUser,
  onRoleChange,
  onToggleProjectAccess
}) {
  return (
    <div className="premium-card sticky top-4 text-left">
      {selectedUser ? (
        <div className="flex flex-col gap-6">
          
          <div className="pb-4 border-b border-slate-100 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={selectedUser.avatar} 
                alt={selectedUser.name} 
                className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-teal/20" 
              />
              <div>
                <h4 className="text-sm font-bold text-brand-blue">{selectedUser.name}</h4>
                <p className="text-[10px] text-slate-400 font-mono">{selectedUser.email}</p>
              </div>
            </div>
            <Shield size={16} className="text-brand-teal" />
          </div>

          <div>
            <h5 className="text-[10px] font-bold text-brand-teal uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Key size={12} />
              Erişim Rolü Seçici
            </h5>
            
            <div className="flex flex-col gap-2">
              {rolesList.map((role) => (
                <button
                  key={role.name}
                  type="button"
                  onClick={() => onRoleChange(selectedUser.id, role.name)}
                  disabled={activeRole !== 'Admin' || selectedUser.id === currentUser?.id}
                  className={`flex items-start gap-3 p-2.5 rounded-xl border text-left transition-all disabled:opacity-75 disabled:cursor-not-allowed ${
                    selectedUser.role === role.name
                      ? 'border-brand-teal bg-brand-teal/5 text-brand-teal shadow-xs font-medium'
                      : 'border-slate-100 hover:border-slate-200 bg-white/40 hover:bg-white text-slate-600'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {selectedUser.role === role.name ? (
                      <CheckCircle2 size={13} className="text-brand-teal" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-slate-300 bg-white" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold leading-none">{role.label}</div>
                    <p className="text-[9px] text-slate-400 font-light mt-1 leading-relaxed">
                      {role.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-[10px] font-bold text-brand-teal uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Briefcase size={12} />
              Proje Kapsamında Erişim
            </h5>

            <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
              {projects.map((project) => {
                const isAdmin = selectedUser.role === 'Admin';
                const hasAccess = isAdmin ? true : project.members?.includes(selectedUser.id);
                const isToggleDisabled = isAdmin && activeRole === 'Project Manager';

                return (
                  <div 
                    key={project.id} 
                    className="flex justify-between items-center bg-white/40 border border-slate-100/80 p-2.5 rounded-xl hover:bg-white transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-xs shrink-0" 
                        style={{ backgroundColor: project.color || '#0f4c5c' }}
                      >
                        {project.icon || project.name[0]}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-brand-blue">{project.name}</div>
                        <div className="text-[9.5px] text-slate-400 font-light">{project.org}</div>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      disabled={isToggleDisabled}
                      onClick={() => onToggleProjectAccess(selectedUser.id, project.id, hasAccess)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 outline-none shrink-0 border-none ${isToggleDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      style={{ backgroundColor: hasAccess ? '#0f4c5c' : '#cbd5e1' }}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-xs ${
                        hasAccess ? 'transform translate-x-4' : ''
                      }`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-12 px-6">
          <Shield className="w-12 h-12 text-slate-200 mb-3" />
          <h4 className="text-xs font-bold text-brand-blue">Seçili Kullanıcı Yok</h4>
          <p className="text-[10px] text-slate-400 max-w-[200px] mt-1.5 leading-relaxed">
            Yetkileri, proje erişimlerini ve rolleri düzenlemek için listeden bir üye seçin.
          </p>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { Trash2, PlusCircle } from 'lucide-react';

export default function ProjectMembersTab({
  activeProject,
  people = [],
  activeRole,
  memberToAdd,
  setMemberToAdd,
  onAddMember,
  onRemoveMember
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <div className={`${activeRole === 'Admin' || activeRole === 'Project Manager' ? 'lg:col-span-2' : 'lg:col-span-3'} premium-card`}>
        <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">
          Proje Üyeleri Listesi
        </h3>
        <div className="flex flex-col gap-3">
          {activeProject.members?.map((memberId) => {
            const member = people.find((p) => p.id === memberId);
            if (!member) return null;
            const isOwner = activeProject.ownerId === memberId;

            return (
              <div
                key={member.id}
                className="flex justify-between items-center bg-white/40 border border-slate-100/50 p-3 rounded-2xl hover:bg-white/70 transition-all"
              >
                <div className="flex items-center gap-3">
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-200 text-xs font-bold flex items-center justify-center">
                      {member.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-brand-blue">{member.name}</span>
                      {isOwner && (
                        <span className="text-[8px] bg-brand-teal text-white px-2 py-0.5 rounded-full font-bold">Sahibi</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block">{member.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-400 font-semibold bg-slate-50 border border-slate-200/50 px-2 py-1 rounded-md">
                    {member.role}
                  </span>
                  {!isOwner && (activeRole === 'Admin' || activeRole === 'Project Manager') && (
                    <button
                      onClick={() => onRemoveMember(member.id)}
                      className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer border-none"
                      title="Projeden Çıkar"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(activeRole === 'Admin' || activeRole === 'Project Manager') && (
        <div className="lg:col-span-1 premium-card">
          <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase border-b border-slate-100 pb-2 mb-4">
            Yeni Üye Ekle
          </h3>
          <p className="text-[11.5px] text-slate-400 leading-relaxed font-light mb-4">
            Çalışma alanında kayıtlı olan takım arkadaşlarınızı projeye atayın.
          </p>

          <div className="flex flex-col gap-3">
            <select
              value={memberToAdd}
              onChange={(e) => setMemberToAdd(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 px-4 py-2.5 rounded-xl outline-none"
            >
              <option value="">Seçiniz...</option>
              {people
                .filter((p) => !activeProject.members?.includes(p.id))
                .filter((p) => {
                  if (activeRole === 'Project Manager') {
                    return p.role !== 'Admin' && p.role !== 'admin';
                  }
                  return true;
                })
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
            </select>

            <button
              onClick={onAddMember}
              disabled={!memberToAdd}
              className="premium-btn w-full text-xs font-bold flex items-center justify-center gap-1.5 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PlusCircle size={14} />
              Projeye Ekle
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

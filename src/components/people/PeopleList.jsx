import React from 'react';
import { Search, Trash2 } from 'lucide-react';

export default function PeopleList({
  filteredPeople = [],
  selectedUserId,
  onSelectUser,
  searchQuery,
  setSearchQuery,
  currentUser,
  activeRole,
  onRemoveMember,
  getUserProjectsCount,
  getRoleLabel,
  getRoleColor
}) {
  return (
    <div className="premium-card text-left">
      
      <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100">
        <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase">Üye Listesi</h3>
        
        <div className="relative w-full max-w-[240px]">
          <Search className="absolute left-3 top-2 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="İsim veya e-posta ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200/80 rounded-xl focus:border-brand-teal focus:bg-white outline-none transition-all text-slate-700"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[10px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 font-bold">
              <th className="px-4 py-3 uppercase tracking-wider">Üye / Bilgi</th>
              <th className="px-4 py-3 uppercase tracking-wider">Rol</th>
              <th className="px-4 py-3 uppercase tracking-wider text-center">Projeler</th>
              <th className="px-4 py-3 uppercase tracking-wider text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {filteredPeople.length > 0 ? (
              filteredPeople.map((member) => (
                <tr 
                  key={member.id}
                  onClick={() => onSelectUser(member.id)}
                  className={`border-b border-slate-100/50 hover:bg-slate-50/40 transition-colors cursor-pointer ${
                    selectedUserId === member.id ? 'bg-brand-cyan/5 border-l-2 border-l-brand-teal' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=6366f1&color=fff`} 
                        alt={member.name} 
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=6366f1&color=fff`;
                        }}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-100 shrink-0" 
                      />
                      <div>
                        <div className="text-xs font-bold text-brand-blue flex items-center gap-1.5">
                          {member.name}
                          {member.id === currentUser?.id && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-brand-teal/10 text-brand-teal font-medium">Siz</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">{member.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getRoleColor(member.role)}`}>
                      {getRoleLabel(member.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {getUserProjectsCount(member.id)} Proje
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    {activeRole === 'Admin' && (
                      <button
                        type="button"
                        disabled={member.id === currentUser?.id}
                        onClick={() => onRemoveMember(member.id)}
                        className={`p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors border-none bg-transparent cursor-pointer ${
                          member.id === currentUser?.id ? 'opacity-30 cursor-not-allowed' : ''
                        }`}
                        title="Çalışma alanından kaldır"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-8 text-xs text-slate-400">
                  Arama kriterlerine uygun üye bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

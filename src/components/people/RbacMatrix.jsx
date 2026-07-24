import React from 'react';
import { ShieldCheck, CheckCircle2, Minus, Sparkles } from 'lucide-react';

export default function RbacMatrix({
  selectedUser,
  rolesList = [],
  permissionsMatrix = [],
  getRoleLabel
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl mt-10 text-left animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shrink-0">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <span>RBAC Yetki ve Rol Matrisi</span>
              <Sparkles size={14} className="text-amber-500" />
            </h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Çalışma alanındaki varsayılan rollerin sistem izin kapsamları.
            </p>
          </div>
        </div>

        {selectedUser && (
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3.5 py-1.5 rounded-2xl border border-indigo-500/30 shrink-0">
            Seçili Üye Rolü: <span className="font-black underline">{getRoleLabel(selectedUser.role)}</span>
          </div>
        )}
      </div>
      
      {/* Table Container */}
      <div className="w-full overflow-x-auto pb-2">
        <table className="w-full border-separate border-spacing-y-2 text-xs min-w-[650px]">
          <thead>
            <tr className="text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              <th className="py-2.5 px-4 text-left w-[38%]">İZİN KAPSAMI</th>
              {rolesList.map((r) => {
                const isSelectedUserRole = selectedUser && selectedUser.role === r.name;
                return (
                  <th
                    key={r.name}
                    className={`py-2.5 px-3 text-center font-extrabold transition-all duration-300 ${
                      isSelectedUserRole 
                        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 rounded-t-2xl border-t-2 border-x border-indigo-500/40'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {r.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {permissionsMatrix.map((perm, idx) => (
              <tr 
                key={idx} 
                className="bg-slate-50/80 dark:bg-slate-800/40 hover:bg-indigo-50/40 dark:hover:bg-slate-800/80 transition-all rounded-2xl border border-slate-200/60 dark:border-slate-700/60"
              >
                <td className="py-3 px-4 rounded-l-2xl">
                  <div className="font-extrabold text-xs text-slate-800 dark:text-slate-100">{perm.name}</div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{perm.desc}</div>
                </td>
                {rolesList.map((r) => {
                  const isSelectedUserRole = selectedUser && selectedUser.role === r.name;
                  const hasPermission = perm.roles[r.name];
                  return (
                    <td
                      key={r.name}
                      className={`py-3 px-3 text-center transition-all duration-300 ${
                        isSelectedUserRole ? 'bg-indigo-500/10 border-x border-indigo-500/30' : ''
                      }`}
                    >
                      {hasPermission ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={14} />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 font-extrabold">
                          <Minus size={13} strokeWidth={2.5} />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            
            {selectedUser && (
              <tr>
                <td className="p-0 border-none"></td>
                {rolesList.map((r) => {
                  const isSelectedUserRole = selectedUser.role === r.name;
                  return (
                    <td
                      key={r.name}
                      className={`p-0 border-none h-2 transition-all duration-300 ${
                        isSelectedUserRole ? 'bg-indigo-500/10 border-x border-b-2 border-indigo-500/40 rounded-b-2xl' : ''
                      }`}
                    ></td>
                  );
                })}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

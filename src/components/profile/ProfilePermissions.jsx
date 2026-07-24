import React from 'react';
import { Shield, CheckCircle2, XCircle } from 'lucide-react';
import { permissionsMatrix, rolesList } from '../../constants/profileConstants';

export default function ProfilePermissions({ activeRole }) {
  const roleDetails = rolesList.find(r => r.name === activeRole) || rolesList[2];

  return (
    <div className="premium-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-brand-blue tracking-wider uppercase flex items-center gap-2">
          <Shield size={16} className="text-brand-teal" />
          Rol ve Erişim İzinleriniz
        </h3>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${roleDetails.colorClass}`}>
          {roleDetails.label} Yetkileri
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed mb-5 font-medium">
        <strong>Rol Açıklaması:</strong> {roleDetails.description}
      </p>

      <div className="flex flex-col border border-slate-100 rounded-2xl overflow-hidden bg-white/40 shadow-inner">
        <div className="grid grid-cols-5 bg-slate-50 px-4 py-2.5 border-b border-slate-100 font-bold text-[10px] text-slate-400 tracking-wider uppercase">
          <span className="col-span-3">İşlem / Modül</span>
          <span className="col-span-2 text-right">Erişim Durumu</span>
        </div>

        <div className="flex flex-col divide-y divide-slate-100">
          {permissionsMatrix.map((item, idx) => {
            const hasAccess = item.roles[activeRole];
            return (
              <div key={idx} className="grid grid-cols-5 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors">
                <div className="col-span-3 flex flex-col">
                  <span className="text-xs font-bold text-brand-blue">{item.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium mt-0.5">{item.desc}</span>
                </div>
                <div className="col-span-2 flex justify-end">
                  {hasAccess ? (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      <CheckCircle2 size={10} />
                      Yetkili
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full">
                      <XCircle size={10} />
                      Yetkisiz
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

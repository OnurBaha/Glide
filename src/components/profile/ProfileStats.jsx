import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function ProfileStats({
  assignedItems,
  todoItems,
  inProgressItems,
  doneItems,
  completionRate
}) {
  return (
    <div className="premium-card">
      <h3 className="text-sm font-bold text-brand-blue tracking-wider uppercase mb-5 flex items-center gap-2">
        <CheckCircle size={16} className="text-brand-teal" />
        Görev İstatistikleri
      </h3>

      {assignedItems.length === 0 ? (
        <div className="text-center py-6">
          <span className="text-xs text-slate-400 font-medium">Atanmış herhangi bir görev bulunmuyor.</span>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          
          <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl border border-white/40">
            <div className="relative w-14 h-14 flex items-center justify-center font-bold text-brand-teal text-sm bg-white rounded-full shadow-inner border border-brand-teal/10">
              {completionRate}%
            </div>
            <div>
              <span className="text-xs font-bold text-brand-blue">Görev Tamamlama Oranı</span>
              <span className="text-[10px] text-slate-400 block font-semibold mt-0.5">
                Toplam {assignedItems.length} görevden {doneItems.length} tanesi bitirildi.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 bg-slate-50/50 border border-white rounded-xl">
              <span className="text-xs text-slate-400 font-bold block">Yapılacak</span>
              <span className="text-lg font-bold text-slate-600 block mt-1">{todoItems.length}</span>
            </div>
            <div className="p-3 bg-blue-50/40 border border-blue-100/50 rounded-xl">
              <span className="text-xs text-blue-500 font-bold block">Devam Eden</span>
              <span className="text-lg font-bold text-blue-600 block mt-1">{inProgressItems.length}</span>
            </div>
            <div className="p-3 bg-green-50/40 border border-green-100/50 rounded-xl">
              <span className="text-xs text-green-500 font-bold block">Tamamlanan</span>
              <span className="text-lg font-bold text-green-600 block mt-1">{doneItems.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

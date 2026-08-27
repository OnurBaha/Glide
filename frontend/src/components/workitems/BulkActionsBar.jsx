import React from 'react';
import { AlertCircle, Trash2, X } from 'lucide-react';

export default function BulkActionsBar({
  selectedItemIds = [],
  activeRole,
  onBulkStatusChange,
  onBulkDelete,
  onClearSelection
}) {
  if (selectedItemIds.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200 shadow-2xl px-6 py-3 rounded-full flex items-center gap-6 z-40 transition-all duration-300 animate-slide-up">
      <div className="flex items-center gap-2 border-r border-slate-100 pr-4">
        <AlertCircle size={15} className="text-brand-teal" />
        <span className="text-xs font-bold text-brand-blue">
          {selectedItemIds.length} iş öğesi seçildi
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Toplu Durum:</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onBulkStatusChange('todo')}
            className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 transition-colors cursor-pointer">
            
            Yapılacak
          </button>
          <button
            type="button"
            onClick={() => onBulkStatusChange('in_progress')}
            className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 transition-colors cursor-pointer">
            
            Devam Ediyor
          </button>
          <button
            type="button"
            onClick={() => onBulkStatusChange('done')}
            className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 transition-colors cursor-pointer">
            
            Tamamlandı
          </button>
        </div>

        <div className="w-[1px] h-4 bg-slate-200 mx-2"></div>

        <button
          type="button"
          onClick={onBulkDelete}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full text-[10px] font-bold shadow-sm transition-all border-none cursor-pointer">
          
          <Trash2 size={11} />
          <span>Toplu Sil</span>
        </button>

        <button
          type="button"
          onClick={onClearSelection}
          className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors bg-transparent border-none cursor-pointer"
          title="Seçimi Temizle">
          
          <X size={14} />
        </button>
      </div>
    </div>);

}
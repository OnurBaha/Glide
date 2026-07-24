import React from 'react';
import { Trash2, Plus } from 'lucide-react';

export default function LabelsTab({
  labels = [],
  newLabelName,
  setNewLabelName,
  onAddLabel,
  onRemoveLabel
}) {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn text-left">
      <div>
        <h3 className="text-sm font-bold text-brand-blue mb-1">Görev Etiketleri (Labels)</h3>
        <p className="text-xs text-slate-400">İş öğelerini sınıflandırmak ve önceliklendirmek amacıyla etiketler oluşturun.</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mevcut Etiketler</label>
        <div className="flex flex-wrap gap-2 p-4 bg-slate-50/50 rounded-xl border border-slate-100 min-h-[80px] items-center">
          {labels && labels.length > 0 ? (
            labels.map((label) => (
              <div
                key={label}
                className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 bg-white border border-slate-200 pl-3 pr-2 py-1 rounded-full shadow-sm"
              >
                <span>{label}</span>
                <button
                  type="button"
                  onClick={() => onRemoveLabel(label)}
                  className="text-slate-400 hover:text-rose-500 p-0.5 rounded-full hover:bg-slate-100 transition-all cursor-pointer border-none bg-transparent"
                  title="Sil"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">Hiç etiket tanımlanmamış.</span>
          )}
        </div>
      </div>

      <form onSubmit={onAddLabel} className="flex flex-col gap-4 border-t border-slate-100 pt-5">
        <h4 className="text-xs font-bold text-brand-blue">Yeni Etiket Ekle</h4>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Örn: APPS, HOTFIX"
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value.toUpperCase())}
            className="flex-1 px-4 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700 font-semibold"
          />
          <button type="submit" className="premium-btn text-xs px-5 py-2 border-none">
            <Plus size={14} /> Ekle
          </button>
        </div>
      </form>
    </div>
  );
}

import React from 'react';
import { Trash2, Plus } from 'lucide-react';

export default function WorkflowStatesTab({
  states = [],
  newStateName,
  setNewStateName,
  selectedStateColor,
  setSelectedStateColor,
  stateColors = [],
  onAddState,
  onRemoveState
}) {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn text-left">
      <div>
        <h3 className="text-sm font-bold text-brand-blue mb-1">İş Akışı Durumları (Workflow States)</h3>
        <p className="text-xs text-slate-400">Geliştirme süreçlerinizde işlerin geçeceği özel kolonları (states) tanımlayın.</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mevcut Durum Kolonları</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {states.map((state) => {
            const borderClass = state.color ? state.color.replace('bg-', 'border-').split(' ')[0] + '/40' : 'border-slate-100';
            return (
              <div
                key={state.id}
                className={`p-3.5 rounded-xl border flex justify-between items-center group transition-all bg-white hover:shadow-2xs ${borderClass}`}
              >
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${state.color}`}>
                  {state.name}
                </span>
                {state.key !== 'todo' && state.key !== 'in_progress' && state.key !== 'done' && state.id !== 'todo' && state.id !== 'in_progress' && state.id !== 'done' && (
                  <button
                    type="button"
                    onClick={() => onRemoveState(state.id)}
                    className="text-slate-350 hover:text-rose-500 p-1 hover:bg-slate-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                    title="Durumu Kaldır"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={onAddState} className="flex flex-col gap-4 border-t border-slate-100 pt-5">
        <h4 className="text-xs font-bold text-brand-blue">Yeni Durum Kolonu Ekle</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Durum Başlığı (Adı)</label>
            <input
              type="text"
              placeholder="Örn: QA Onayı, Yayında"
              value={newStateName}
              onChange={(e) => setNewStateName(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Renk Teması</label>
            <select
              value={selectedStateColor}
              onChange={(e) => setSelectedStateColor(e.target.value)}
              className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] cursor-pointer text-slate-700 font-medium"
            >
              {stateColors.map((sc, i) => (
                <option key={i} value={sc.class}>{sc.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400">Önizleme:</span>
            {newStateName ? (
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${selectedStateColor}`}>
                {newStateName}
              </span>
            ) : (
              <span className="text-[10px] text-slate-300 italic">Lütfen durum adı yazın</span>
            )}
          </div>
          <button type="submit" className="premium-btn text-xs px-4 py-1.5 border-none">
            <Plus size={14} /> Ekle
          </button>
        </div>
      </form>
    </div>
  );
}

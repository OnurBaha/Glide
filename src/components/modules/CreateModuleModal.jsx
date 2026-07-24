import React from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function CreateModuleModal({
  isOpen,
  onClose,
  onSubmit,
  newModuleData,
  setNewModuleData,
  people = []
}) {
  useBodyScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left animate-in zoom-in-95 duration-200"
      >
        
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
            <Sparkles size={16} className="text-indigo-500" />
            <span>Yeni Epic / Modül Oluştur</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">EPIC ADI *</label>
            <input
              type="text"
              required
              placeholder="örn: Web App Karanlık Mod Desteği"
              value={newModuleData.name}
              onChange={(e) => setNewModuleData({ ...newModuleData, name: e.target.value })}
              className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">AÇIKLAMA</label>
            <textarea
              rows={3}
              placeholder="Bu Epic modülün genel kapsamını açıklayın..."
              value={newModuleData.desc}
              onChange={(e) => setNewModuleData({ ...newModuleData, desc: e.target.value })}
              className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">SORUMLU LİDER</label>
              <select
                value={newModuleData.leadId}
                onChange={(e) => setNewModuleData({ ...newModuleData, leadId: e.target.value })}
                className="w-full text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer focus:border-indigo-500"
              >
                <option value="">Seçin...</option>
                {people.filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">BAŞLANGIÇ DURUMU</label>
              <select
                value={newModuleData.status}
                onChange={(e) => setNewModuleData({ ...newModuleData, status: e.target.value })}
                className="w-full text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer focus:border-indigo-500"
              >
                <option value="Planned">Planlandı</option>
                <option value="In Progress">Devam Ediyor</option>
                <option value="Completed">Tamamlandı</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">BAŞLANGIÇ TARİHİ</label>
              <input
                type="date"
                value={newModuleData.startDate}
                onChange={(e) => setNewModuleData({ ...newModuleData, startDate: e.target.value })}
                className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">BİTİŞ TARİHİ</label>
              <input
                type="date"
                value={newModuleData.targetDate}
                onChange={(e) => setNewModuleData({ ...newModuleData, targetDate: e.target.value })}
                className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">MILESTONE GRUBU</label>
              <input
                type="text"
                placeholder="örn: Milestone 1: MVP"
                value={newModuleData.milestone}
                onChange={(e) => setNewModuleData({ ...newModuleData, milestone: e.target.value })}
                className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">FEATURE / ÖZELLİK ETİKETİ</label>
              <input
                type="text"
                placeholder="örn: Arayüz Geliştirme"
                value={newModuleData.feature}
                onChange={(e) => setNewModuleData({ ...newModuleData, feature: e.target.value })}
                className="w-full text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors bg-transparent cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-md border-none cursor-pointer"
            >
              <Check size={14} />
              <span>Epic Oluştur</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

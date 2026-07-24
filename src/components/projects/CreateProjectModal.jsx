import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function CreateProjectModal({ 
  isOpen, 
  onClose, 
  newProject, 
  setNewProject, 
  onSubmit, 
  people = [], 
  colorOptions = []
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
        className="bg-white dark:bg-slate-900 w-full max-w-lg shadow-2xl relative border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left animate-in zoom-in-95 duration-200"
      >
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer border-none"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            Yeni Proje Oluştur <Sparkles size={18} className="text-indigo-500" />
          </h3>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-400 mt-1">
            Çalışma alanınıza yeni bir proje ekleyip ekibinizi atayın.
          </p>
        </div>

        {/* Form Controls */}
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Proje Adı *</label>
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="Örn: E-Ticaret Arayüzü"
                className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Organizasyon *</label>
              <input
                type="text"
                value={newProject.org}
                onChange={(e) => setNewProject({ ...newProject, org: e.target.value })}
                placeholder="Örn: Slack Ltd."
                className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Açıklama *</label>
            <textarea
              value={newProject.desc}
              onChange={(e) => setNewProject({ ...newProject, desc: e.target.value })}
              placeholder="Proje hakkında detaylar..."
              className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-medium min-h-[90px]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Proje Sahibi *</label>
              <select
                value={newProject.ownerId}
                onChange={(e) => setNewProject({ ...newProject, ownerId: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                required
              >
                <option value="" disabled>Seçiniz</option>
                {people
                  .filter((p) => p.role !== 'Guest' && p.role !== 'guest')
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Başlangıç Tarihi *</label>
              <input
                type="date"
                value={newProject.startDate}
                onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Bitiş Tarihi *</label>
              <input
                type="date"
                value={newProject.dueDate}
                onChange={(e) => setNewProject({ ...newProject, dueDate: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-3 py-3 rounded-2xl outline-none focus:border-indigo-500 transition-all text-slate-900 dark:text-white font-bold"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-wider">Tema Rengi</label>
            <div className="flex gap-3">
              {colorOptions.map((co) => (
                <button
                  key={co.value}
                  type="button"
                  onClick={() => setNewProject({ ...newProject, color: co.value })}
                  className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${
                    newProject.color === co.value
                      ? 'border-indigo-600 scale-110 shadow-md ring-2 ring-indigo-500/30'
                      : 'border-transparent opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: co.value }}
                  title={co.name}
                />
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border-none cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-black text-xs rounded-full shadow-lg hover:scale-105 transition-all border-none cursor-pointer"
            >
              Proje Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

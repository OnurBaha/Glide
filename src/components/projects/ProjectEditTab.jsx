import React from 'react';
import { Save, Trash2, AlertTriangle, Sparkles } from 'lucide-react';

export default function ProjectEditTab({
  editProject,
  setEditProject,
  people = [],
  colorOptions = [],
  onSubmit,
  onDeleteProject
}) {
  if (!editProject) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      
      {/* Left Form Panel */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
          <Sparkles className="text-indigo-500" size={16} />
          <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 tracking-wider uppercase">
            Proje Detaylarını Güncelle
          </h3>
        </div>
        
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Proje Adı *</label>
              <input
                type="text"
                value={editProject.name}
                onChange={(e) => setEditProject({ ...editProject, name: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500 transition-all"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Organizasyon *</label>
              <input
                type="text"
                value={editProject.org}
                onChange={(e) => setEditProject({ ...editProject, org: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500 transition-all"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Açıklama *</label>
            <textarea
              rows={3}
              value={editProject.desc}
              onChange={(e) => setEditProject({ ...editProject, desc: e.target.value })}
              className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-semibold focus:border-indigo-500 transition-all resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Durum *</label>
              <select
                value={editProject.status}
                onChange={(e) => setEditProject({ ...editProject, status: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500 cursor-pointer"
                required
              >
                <option value="On Track">Yolunda</option>
                <option value="At Risk">Risk Altında</option>
                <option value="Behind">Gecikmede</option>
                <option value="Paused">Duraklatıldı</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Proje Sahibi *</label>
              <select
                value={editProject.ownerId}
                onChange={(e) => setEditProject({ ...editProject, ownerId: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500 cursor-pointer"
                required
              >
                {people
                  .filter((p) => (p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir') || p.id === editProject.ownerId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.role})
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Başlangıç Tarihi *</label>
              <input
                type="date"
                value={editProject.startDate || ''}
                onChange={(e) => setEditProject({ ...editProject, startDate: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Bitiş Tarihi *</label>
              <input
                type="date"
                value={editProject.dueDate || ''}
                onChange={(e) => setEditProject({ ...editProject, dueDate: e.target.value })}
                className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-3 rounded-2xl outline-none text-slate-900 dark:text-white font-bold focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tema Rengi</label>
            <div className="flex gap-3">
              {colorOptions.map((co) => (
                <button
                  key={co.value}
                  type="button"
                  onClick={() => setEditProject({ ...editProject, color: co.value })}
                  className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${
                    editProject.color === co.value ? 'border-slate-800 dark:border-white scale-110 shadow-md ring-2 ring-indigo-500/30' : 'border-transparent hover:scale-105 opacity-80'
                  }`}
                  style={{ backgroundColor: co.value }}
                  title={co.name}
                />
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl shadow-md transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2"
            >
              <Save size={15} />
              <span>Değişiklikleri Kaydet</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right Danger Zone Panel */}
      <div className="lg:col-span-1 bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/60 rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between space-y-6">
        <div>
          <div className="flex items-center gap-2 border-b border-rose-200/60 dark:border-rose-900/50 pb-3 mb-4">
            <span className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
              <AlertTriangle size={18} />
            </span>
            <h3 className="text-xs font-black text-rose-600 dark:text-rose-400 tracking-wider uppercase">
              Tehlikeli Bölge
            </h3>
          </div>
          
          <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
            Bu projeyi silmek, onunla ilişkili tüm verileri (iş öğeleri, dokümanlar, döngüler vb.) çalışma alanından <strong className="text-rose-600 dark:text-rose-400 font-extrabold">kalıcı olarak kaldıracaktır</strong>. Bu işlem geri alınamaz.
          </p>
        </div>

        <div className="pt-4 border-t border-rose-200/40 dark:border-rose-900/40">
          <button
            type="button"
            onClick={onDeleteProject}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs tracking-wide py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] border-none cursor-pointer"
          >
            <Trash2 size={15} />
            <span>Projeyi Tamamen Sil</span>
          </button>
        </div>
      </div>

    </div>
  );
}

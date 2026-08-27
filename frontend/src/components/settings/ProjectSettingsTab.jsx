import React from 'react';

export default function ProjectSettingsTab({
  projects = [],
  selectedProjectId,
  setSelectedProjectId,
  projectForm,
  setProjectForm,
  onSubmit,
  onArchiveProject,
  onDeleteProject
}) {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn text-left">
      <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div>
        <h3 className="text-sm font-bold text-brand-blue mb-1">Proje Yapılandırma Ayarları</h3>
        <p className="text-xs text-slate-400">Çalışma alanındaki projelerin detaylarını, bitiş sürelerini ve sağlık durumlarını güncelleyin.</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-bold text-slate-400 uppercase">Düzenlenecek Proje</label>
        <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] cursor-pointer text-slate-700 font-semibold">
            
          <option value="">-- Proje Seçin --</option>
          {projects.map((p) =>
            <option key={p.id} value={p.id}>{p.name} ({p.org})</option>
            )}
        </select>
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 animate-in fade-in duration-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Proje Adı</label>
            <input
                type="text"
                required
                disabled={!selectedProjectId}
                value={projectForm.name}
                onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                className="px-3.5 py-2 text-xs bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700 font-semibold transition-all"
                placeholder={!selectedProjectId ? '-- Proje Seçin --' : 'Proje Adı'} />
              
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Proje Organizasyonu</label>
            <input
                type="text"
                required
                disabled={!selectedProjectId}
                value={projectForm.org}
                onChange={(e) => setProjectForm({ ...projectForm, org: e.target.value })}
                className="px-3.5 py-2 text-xs bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700 font-medium transition-all"
                placeholder={!selectedProjectId ? '-- Proje Seçin --' : 'Proje Organizasyonu'} />
              
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Proje Sağlık Durumu</label>
            <select
                disabled={!selectedProjectId}
                value={projectForm.status}
                onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                className="px-3.5 py-2 text-xs bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] cursor-pointer text-slate-700 font-medium transition-all">
                
              <option value="On Track">Yolunda (On Track)</option>
              <option value="Needs Attention">Dikkat Gerektiriyor</option>
              <option value="At Risk">Riskli (At Risk)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Proje Bitiş Tarihi</label>
            <input
                type="date"
                disabled={!selectedProjectId}
                value={projectForm.dueDate}
                onChange={(e) => setProjectForm({ ...projectForm, dueDate: e.target.value })}
                className="px-3.5 py-2 text-xs bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700 cursor-pointer font-medium transition-all" />
              
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase">Kısa Açıklama (Description)</label>
          <textarea
              rows={3}
              disabled={!selectedProjectId}
              value={projectForm.desc}
              onChange={(e) => setProjectForm({ ...projectForm, desc: e.target.value })}
              className="px-3.5 py-2 text-xs bg-white disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] resize-none text-slate-700 font-medium transition-all"
              placeholder={!selectedProjectId ? '-- Proje Seçin --' : 'Proje açıklaması girin...'} />
            
        </div>

        <div className="border-t border-slate-100 pt-5 flex justify-end">
          <button
              type="submit"
              disabled={!selectedProjectId}
              className="premium-btn text-xs px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
              
            Proje Bilgilerini Güncelle
          </button>
        </div>
      </div>
    </form>

    {selectedProjectId &&
      <div className="mt-8 border border-rose-100 rounded-xl p-4 bg-rose-50/30">
        <h4 className="text-xs font-bold text-rose-600 mb-2">Tehlikeli İşlemler (Danger Zone)</h4>
        <p className="text-[10px] text-slate-500 mb-4">Bu eylemler geri alınamaz veya proje verilerinizin sistemdeki görünürlüğünü etkiler.</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onArchiveProject(selectedProjectId)}
            className="px-4 py-2 bg-white border border-rose-200 text-rose-600 text-xs font-bold rounded-xl hover:bg-rose-50 transition-colors cursor-pointer">
            
            Projeyi Arşivle
          </button>
          <button
            type="button"
            onClick={() => onDeleteProject(selectedProjectId)}
            className="px-4 py-2 bg-rose-500 text-white border-none text-xs font-bold rounded-xl hover:bg-rose-600 transition-colors cursor-pointer">
            
            Projeyi Sil
          </button>
        </div>
      </div>
      }
    </div>);

}
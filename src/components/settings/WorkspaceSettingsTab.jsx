import React from 'react';

export default function WorkspaceSettingsTab({
  workspaceForm,
  setWorkspaceForm,
  onSubmit
}) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 animate-fadeIn text-left">
      <div>
        <h3 className="text-sm font-bold text-brand-blue mb-1">Genel Çalışma Alanı Ayarları</h3>
        <p className="text-xs text-slate-400">Çalışma alanınızın temel tanımlayıcılarını ve organizasyon bilgilerini yönetin.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase">Çalışma Alanı Adı</label>
          <input
            type="text"
            required
            value={workspaceForm.workspaceName}
            onChange={(e) => setWorkspaceForm({ ...workspaceForm, workspaceName: e.target.value })}
            className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase">Çalışma Alanı URL Uzantısı (Slug)</label>
          <input
            type="text"
            required
            value={workspaceForm.workspaceSlug}
            onChange={(e) => setWorkspaceForm({ ...workspaceForm, workspaceSlug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
            className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] font-mono text-slate-500"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-bold text-slate-400 uppercase">Resmi Şirket / Organizasyon Unvanı</label>
        <input
          type="text"
          required
          value={workspaceForm.workspaceOrg}
          onChange={(e) => setWorkspaceForm({ ...workspaceForm, workspaceOrg: e.target.value })}
          className="px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] text-slate-700"
        />
      </div>

      <div className="border-t border-slate-100 pt-5 flex justify-end">
        <button type="submit" className="premium-btn text-xs px-6 py-2">
          Değişiklikleri Kaydet
        </button>
      </div>
    </form>
  );
}

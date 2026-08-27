import React from 'react';

export default function DocLinkModal({
  isOpen,
  onClose,
  onSubmit,
  linkTitle,
  setLinkTitle,
  linkUrl,
  setLinkUrl
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs">
      <div className="bg-white rounded-2xl p-5 shadow-2xl w-80 text-left border border-slate-100 animate-zoom-in">
        <h3 className="text-xs font-bold text-slate-800 mb-3.5">Bağlantı (Link) Ekle</h3>
        <div className="space-y-2.5 mb-4">
          <div>
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Bağlantı Metni
            </label>
            <input
              type="text"
              placeholder="Örn. Detaylı Rapor"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-brand-teal" />
            
          </div>
          <div>
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              URL Adresi
            </label>
            <input
              type="text"
              placeholder="Örn. https://example.com"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-brand-teal" />
            
          </div>
        </div>
        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 font-medium cursor-pointer bg-transparent">
            
            İptal
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="premium-btn py-1.5 px-3 text-xs">
            
            Ekle
          </button>
        </div>
      </div>
    </div>);

}
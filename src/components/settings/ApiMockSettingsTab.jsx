import React from 'react';
import { Key, EyeOff, Eye, Sliders, Loader2, RefreshCw, Info } from 'lucide-react';

export default function ApiMockSettingsTab({
  apiKeyInput,
  setApiKeyInput,
  showApiKey,
  setShowApiKey,
  mockForm,
  setMockForm,
  isTestingConnection,
  onApiKeySubmit,
  onMockSubmit,
  onTestConnection
}) {
  return (
    <div className="flex flex-col gap-6 animate-fadeIn text-left">
      <div>
        <h3 className="text-sm font-bold text-brand-blue mb-1">API & Mock Entegrasyonu Ayarları</h3>
        <p className="text-xs text-slate-400">Harici sistemler, web kancaları (webhooks) ve mock test sunucusu ayarlarını yapılandırın.</p>
      </div>

      <form onSubmit={onApiKeySubmit} className="flex flex-col gap-4 bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200/50">
          <Key size={14} className="text-[#0f4c5c]" />
          <h4 className="text-xs font-bold text-brand-blue">Canlı Web API Belirteci</h4>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase">API Erişim Anahtarı</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="w-full px-4 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none font-mono text-slate-600 pr-10 focus:border-[#0f4c5c]"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer border-none bg-transparent"
              >
                {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <button type="submit" className="premium-btn text-xs px-4 py-2 border-none">
              Güncelle
            </button>
          </div>
        </div>
      </form>

      <form onSubmit={onMockSubmit} className="flex flex-col gap-4 bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/50">
          <div className="flex items-center gap-2">
            <Sliders size={14} className="text-[#0f4c5c]" />
            <h4 className="text-xs font-bold text-brand-blue">Mock Veri Entegrasyonu</h4>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={mockForm.mockEnabled}
              onChange={(e) => setMockForm({ ...mockForm, mockEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0f4c5c]"></div>
            <span className="ml-2 text-[10px] font-bold text-slate-500 uppercase">AKTİF</span>
          </label>
        </div>

        <div className="flex flex-col gap-4">
          
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Simüle Edilen Gecikme (Latency)</label>
              <span className="text-[10px] font-mono font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded text-[#0f4c5c]">
                {mockForm.mockDelay}ms
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2000"
              step="50"
              value={mockForm.mockDelay}
              onChange={(e) => setMockForm({ ...mockForm, mockDelay: parseInt(e.target.value) })}
              className="w-full accent-[#0f4c5c] cursor-pointer h-1 bg-slate-200 rounded-lg appearance-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Mock API Endpoint URL</label>
              <input
                type="url"
                value={mockForm.mockUrl}
                onChange={(e) => setMockForm({ ...mockForm, mockUrl: e.target.value })}
                className="w-full px-4 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] font-mono text-slate-500"
                required
                disabled={!mockForm.mockEnabled}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Mock Webhook Alıcı Adresi</label>
              <input
                type="url"
                value={mockForm.mockWebhookUrl}
                onChange={(e) => setMockForm({ ...mockForm, mockWebhookUrl: e.target.value })}
                className="w-full px-4 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0f4c5c] font-mono text-slate-500"
                required
                disabled={!mockForm.mockEnabled}
              />
            </div>
          </div>

          <div className="border-t border-slate-200/50 pt-4 flex gap-2 justify-end">
            <button
              type="button"
              onClick={onTestConnection}
              disabled={!mockForm.mockEnabled || isTestingConnection}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0f4c5c] transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-transparent"
            >
              {isTestingConnection ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Test Ediliyor...
                </>
              ) : (
                <>
                  <RefreshCw size={13} /> Bağlantıyı Test Et
                </>
              )}
            </button>
            <button type="submit" className="premium-btn text-xs px-5 py-2 border-none">
              Ayarları Kaydet
            </button>
          </div>
        </div>
      </form>

      <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-start gap-2.5">
        <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-[10px] font-bold text-slate-500 uppercase leading-none">Yetkilendirme Kapsamı</h4>
          <p className="text-[9.5px] text-slate-400 font-light mt-1.5 leading-relaxed">
            Mock veri motoru yerel depolama simülasyonları için kullanılır. Gerçek bir web kancası göndermek için, mock modunu devre dışı bırakıp Canlı API belirteci yapılandırın.
          </p>
        </div>
      </div>
    </div>
  );
}

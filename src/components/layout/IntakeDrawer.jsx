import React from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Filter, X, ArrowRight } from 'lucide-react';

export default function IntakeDrawer({ open, onClose, requests = [] }) {
  const navigate = useNavigate();
  const priorityColor = { HIGH: 'text-rose-500 bg-rose-50 border border-rose-100', MEDIUM: 'text-amber-600 bg-amber-50 border border-amber-100', LOW: 'text-slate-500 bg-slate-100 border border-slate-200' };
  const priorityLabel = { HIGH: 'Yüksek', MEDIUM: 'Orta', LOW: 'Düşük' };

  const pendingRequests = requests.filter(i => i.status === 'pending');

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[1px]"
          onClick={onClose}
        />
      )}
      
      <div
        className={`fixed top-0 right-0 h-full z-50 glass-panel shadow-2xl border-l border-white/30 flex flex-col
          transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ width: '380px' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/20">
          <div>
            <h2 className="text-sm font-bold text-brand-teal">Gelen Kutusu</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Bekleyen talepler</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-500 bg-white/40 hover:bg-white/60 transition-colors border border-white/30">
              <Filter size={11} />
              Filtrele
            </button>
            <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white/40 hover:bg-white/70 flex items-center justify-center transition-colors border border-white/30">
              <X size={14} className="text-slate-500" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2 bg-brand-teal/5 border-b border-white/10">
          <span className="text-[11px] font-semibold text-brand-teal">
            {pendingRequests.length} bekleyen talep
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {requests.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 italic">
              Talep bulunmuyor.
            </div>
          ) : (
            requests.map(item => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    navigate(`/talepler?id=${item.id}`);
                    onClose();
                  }}
                  className={`flex items-start gap-3 px-5 py-3.5 hover:bg-white/40 cursor-pointer transition-colors border-b border-white/10
                    ${isPending ? 'bg-brand-teal/3 border-l-4 border-l-brand-teal pl-4' : ''}`}
                >
                  {isPending && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal flex-shrink-0 mt-1.5" />
                  )}
                  {!isPending && <span className="w-1.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] leading-snug truncate ${isPending ? 'font-semibold text-brand-blue' : 'font-medium text-slate-600'}`}>
                      {item.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-slate-400 truncate max-w-[150px]" title={item.requesterName || item.requesterEmail}>
                        {item.requesterName || item.requesterEmail}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[11px] text-slate-400 font-semibold">{item.date}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${priorityColor[item.priority] || priorityColor.MEDIUM}`}>
                    {priorityLabel[item.priority] || priorityLabel.MEDIUM}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 border-t border-white/20">
          <NavLink
            to="/talepler"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-brand-teal text-white text-[12px] font-semibold hover:bg-brand-teal/90 transition-colors"
          >
            Tüm Talepleri Görüntüle
            <ArrowRight size={13} />
          </NavLink>
        </div>
      </div>
    </>
  );
}

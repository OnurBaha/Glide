import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotificationsPanel({ open, onClose, anchorRef, notifications = [], onNotificationClick, onMarkAllAsRead }) {
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) onClose();
    }
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full right-0 mt-2 w-80 glass-panel rounded-2xl border border-white/40 shadow-2xl z-50 overflow-hidden"
      style={{ animation: 'fadeSlideDown 0.18s ease' }}
    >
      <div className="px-4 py-3 border-b border-white/20 flex items-center justify-between">
        <span className="text-[13px] font-bold text-brand-teal">Bildirimler</span>
        <button 
          onClick={onMarkAllAsRead}
          className="text-[11px] text-brand-teal/70 hover:text-brand-teal font-medium border-none bg-transparent cursor-pointer"
        >
          Tümünü okundu say
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-[11px] font-light">
            Yeni bir bildirim bulunmamaktadır.
          </div>
        ) : (
          notifications.map(n => {
            const Icon = n.icon;
            return (
              <div
                key={n.id}
                onClick={() => {
                  onNotificationClick(n.id);
                  navigate(n.path, { state: n.state });
                  onClose();
                }}
                className={`flex items-start gap-3 px-4 py-3 hover:bg-white/40 cursor-pointer transition-colors border-b border-white/10
                  ${!n.read ? 'bg-brand-teal/4' : ''}`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${!n.read ? 'bg-brand-teal/15' : 'bg-slate-100'}`}>
                  <Icon size={13} className={!n.read ? 'text-brand-teal' : 'text-slate-400'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[12px] leading-snug ${!n.read ? 'font-semibold text-brand-blue' : 'text-slate-600'}`}>{n.text}</p>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">{n.time}</span>
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-brand-teal flex-shrink-0 mt-1.5" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateDropdown({ open, onClose, anchorRef, options = [] }) {
  const navigate = useNavigate();
  const ref = useRef(null);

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
      className="absolute top-full left-0 mt-2 w-56 glass-panel rounded-2xl border border-white/40 shadow-2xl z-50 overflow-hidden p-1.5"
      style={{ animation: 'fadeSlideDown 0.18s ease' }}
    >
      {options.map(opt => {
        const Icon = opt.icon;
        return (
          <button
            key={opt.label}
            onClick={() => { navigate(opt.path); onClose(); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-teal/8 transition-colors group text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <Icon size={14} className="text-brand-teal" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-brand-blue">{opt.label}</p>
              <p className="text-[10px] text-slate-400">{opt.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

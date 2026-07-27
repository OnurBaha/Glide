import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

const ToastContext = createContext({
  toast: () => {},
});

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toastState, setToastState] = useState({ show: false, message: '', type: 'success' });

  const triggerToast = useCallback((message, type = 'success') => {
    setToastState({ show: true, message, type });
    setTimeout(() => {
      setToastState(prev => ({ ...prev, show: false }));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast: triggerToast }}>
      {children}
      {toastState.show && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce flex items-center gap-3 px-4 py-3 rounded-2xl border bg-white/95 backdrop-blur-md shadow-2xl transition-all duration-300 max-w-sm pointer-events-auto">
          {toastState.type === 'success' && (
            <div className="p-1 rounded-lg bg-emerald-50 text-emerald-500">
              <CheckCircle2 size={18} />
            </div>
          )}
          {toastState.type === 'warning' && (
            <div className="p-1 rounded-lg bg-rose-50 text-rose-500">
              <XCircle size={18} />
            </div>
          )}
          {toastState.type === 'info' && (
            <div className="p-1 rounded-lg bg-blue-50 text-blue-500">
              <Info size={18} />
            </div>
          )}
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-bold text-slate-700">
              {toastState.type === 'success' ? 'Başarılı' : toastState.type === 'warning' ? 'Uyarı / Başarısız' : 'Bilgi'}
            </span>
            <span className="text-[12px] text-slate-600 font-medium leading-snug">
              {toastState.message}
            </span>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

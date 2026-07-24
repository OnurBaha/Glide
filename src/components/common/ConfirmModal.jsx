import React from 'react';
import { X, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = "Emin misiniz?",
  message = "Bu işlemi gerçekleştirmek istediğinize emin misiniz?",
  confirmText,
  cancelText = "İptal",
  type = "danger",
  showCancel = true,
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  const resolvedConfirmText = confirmText || (type === 'danger' ? 'Evet, Sil' : 'Tamam');

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <AlertTriangle className="text-rose-500" size={18} />;
      case 'warning':
        return <AlertCircle className="text-amber-500" size={18} />;
      case 'info':
      default:
        return <Info className="text-sky-500" size={18} />;
    }
  };

  const getConfirmButtonClass = () => {
    switch (type) {
      case 'danger':
        return 'bg-rose-500 hover:bg-rose-600 shadow-rose-200/50 text-white';
      case 'warning':
        return 'bg-amber-500 hover:bg-amber-600 shadow-amber-200/50 text-white';
      case 'info':
      default:
        return 'bg-brand-teal hover:bg-brand-teal-dark shadow-teal-200/50 text-white';
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-sm rounded-2xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 bg-white dark:bg-slate-800 text-left border border-slate-100 dark:border-slate-700 animate-duration-200">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none bg-transparent"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-3">
          {getIcon()}
          <h3 className="text-sm font-bold text-brand-blue dark:text-slate-200">{title}</h3>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed whitespace-pre-line">
          {message}
        </p>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          {showCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-xl border border-slate-200 dark:border-slate-600 cursor-pointer transition-colors"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-bold rounded-xl border-none cursor-pointer shadow-sm transition-all ${getConfirmButtonClass()}`}
          >
            {resolvedConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

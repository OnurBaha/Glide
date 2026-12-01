import React from 'react';
import { X, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Emin misiniz?',
  message = 'Bu işlemi gerçekleştirmek istediğinize emin misiniz?',
  confirmText,
  cancelText = 'İptal',
  type = 'danger',
  showCancel = true,
  onConfirm,
  onCancel,
  onClose
}) {
  if (!isOpen) return null;

  const handleClose = onCancel || onClose || (() => {});
  const resolvedConfirmText = confirmText || (type === 'danger' ? 'Evet, Sil' : 'Tamam');

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <AlertTriangle className="text-rose-500" size={16} />;
      case 'warning':
        return <AlertCircle className="text-amber-500" size={16} />;
      case 'info':
      default:
        return <Info className="text-indigo-500" size={16} />;
    }
  };

  const getConfirmButtonClass = () => {
    switch (type) {
      case 'danger':
        return 'bg-rose-600 hover:bg-rose-700 text-white';
      case 'warning':
        return 'bg-amber-600 hover:bg-amber-700 text-white';
      case 'info':
      default:
        return 'bg-indigo-600 hover:bg-indigo-700 text-white';
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center z-[9999] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl p-5 shadow-2xl relative bg-white dark:bg-[#11141c] text-left border border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer border-0 bg-transparent"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          {getIcon()}
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed whitespace-pre-line">
          {message}
        </p>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          {showCancel && (
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border-0 cursor-pointer transition-colors ${getConfirmButtonClass()}`}
          >
            {resolvedConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

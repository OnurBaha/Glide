import React from 'react';
import { X, Calendar } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function CreateCycleModal({
  isOpen,
  onClose,
  onSubmit
}) {
  const [newCycleName, setNewCycleName] = React.useState('');
  const [newCycleStartDate, setNewCycleStartDate] = React.useState('');
  const [newCycleEndDate, setNewCycleEndDate] = React.useState('');
  const [newCycleTargetPoints, setNewCycleTargetPoints] = React.useState(40);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: newCycleName,
      startDate: newCycleStartDate,
      endDate: newCycleEndDate,
      targetPoints: Number(newCycleTargetPoints) || 40
    });
    setNewCycleName('');
    setNewCycleStartDate('');
    setNewCycleEndDate('');
    setNewCycleTargetPoints(40);
  };
  useBodyScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200">
      
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl w-full max-w-md overflow-hidden max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left animate-in zoom-in-95 duration-200">

        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-brand-teal">
              <Calendar size={16} />
            </div>
            <h3 className="font-bold text-brand-blue text-sm">Yeni Döngü / Sprint Oluştur</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-50 transition-colors bg-transparent border-none cursor-pointer">
            
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Döngü Adı *</label>
            <input
              type="text"
              required
              placeholder="Örn: Sprint 3"
              value={newCycleName}
              onChange={(e) => setNewCycleName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl text-xs text-slate-700 outline-none focus:bg-white focus:border-brand-teal/50 transition-all" />
            
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Başlangıç Tarihi</label>
              <input
                type="date"
                value={newCycleStartDate}
                onChange={(e) => setNewCycleStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl text-xs text-slate-700 outline-none focus:bg-white focus:border-brand-teal/50 transition-all" />
              
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Bitiş Tarihi</label>
              <input
                type="date"
                value={newCycleEndDate}
                onChange={(e) => setNewCycleEndDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl text-xs text-slate-700 outline-none focus:bg-white focus:border-brand-teal/50 transition-all" />
              
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Hedef Puan (Story Points)</label>
            <input
              type="number"
              placeholder="40"
              value={newCycleTargetPoints}
              onChange={(e) => setNewCycleTargetPoints(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl text-xs text-slate-700 outline-none focus:bg-white focus:border-brand-teal/50 transition-all" />
            
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs text-slate-500 font-semibold hover:bg-slate-50 bg-transparent cursor-pointer">
              
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-extrabold shadow-md border-none cursor-pointer">
              
              Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>);

}
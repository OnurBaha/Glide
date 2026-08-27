import React from 'react';
import { X, CheckSquare, Pencil } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function WorkItemModal({
  isOpen,
  onClose,
  onSubmit,
  workItemData,
  setWorkItemData,
  mode = 'create'
}) {
  const projects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const cycles = useSelector((state) => state.cycles.list);
  const modules = useSelector((state) => state.modules.list);
  const globalLabels = useSelector((state) => state.settings?.labels || []);
  useBodyScrollLock(isOpen);

  if (!isOpen || !workItemData) return null;

  const isEdit = mode === 'edit';
  const title = isEdit ? 'İş Öğesini Düzenle' : 'Yeni İş Öğesi Oluştur';
  const submitText = isEdit ? 'Değişiklikleri Kaydet' : 'İş Öğesi Oluştur';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200">
      
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left animate-in zoom-in-95 duration-200">

        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-brand-teal">
              {isEdit ? <Pencil size={16} /> : <CheckSquare size={16} />}
            </div>
            <h3 className="font-bold text-brand-blue text-sm">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-50 transition-colors bg-transparent border-none cursor-pointer">
            
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Başlık *</label>
            <input
              type="text"
              required
              placeholder="Örn: Yeni kontrol paneli düzenini tasarla"
              value={workItemData.title || ''}
              onChange={(e) => setWorkItemData({ ...workItemData, title: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-brand-blue font-medium outline-none focus:bg-white focus:border-brand-teal transition-all" />
            
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Açıklama</label>
            <textarea
              rows={3}
              placeholder="Göreve ait ayrıntıları girin..."
              value={workItemData.desc || ''}
              onChange={(e) => setWorkItemData({ ...workItemData, desc: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-brand-blue font-light outline-none focus:bg-white focus:border-brand-teal transition-all resize-none" />
            
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Proje *</label>
              <select
                required
                value={workItemData.projectId || ''}
                onChange={(e) => setWorkItemData({ ...workItemData, projectId: e.target.value, cycleId: '', moduleId: '' })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white focus:border-brand-teal">
                
                {projects.map((p) =>
                <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Atanan Kişi *</label>
              <select
                required
                value={workItemData.assigneeId || ''}
                onChange={(e) => setWorkItemData({ ...workItemData, assigneeId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white focus:border-brand-teal">
                
                <option value="" disabled>Seçiniz</option>
                {people.filter((p) => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map((p) =>
                <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Döngü / Sprint</label>
              <select
                value={workItemData.cycleId || ''}
                onChange={(e) => setWorkItemData({ ...workItemData, cycleId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white">
                
                <option value="">Seçilmedi</option>
                {cycles.
                filter((c) => c.projectId === workItemData.projectId).
                map((c) =>
                <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Modül / Epic</label>
              <select
                value={workItemData.moduleId || ''}
                onChange={(e) => setWorkItemData({ ...workItemData, moduleId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white">
                
                <option value="">Seçilmedi</option>
                {modules.
                filter((m) => m.projectId === workItemData.projectId).
                map((m) =>
                <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Öncelik *</label>
              <select
                required
                value={workItemData.priority || 'MEDIUM'}
                onChange={(e) => setWorkItemData({ ...workItemData, priority: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white">
                
                <option value="HIGH">Yüksek</option>
                <option value="MEDIUM">Orta</option>
                <option value="LOW">Düşük</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Bitiş Tarihi *</label>
              <input
                type="date"
                required
                value={workItemData.dueDate || ''}
                onChange={(e) => setWorkItemData({ ...workItemData, dueDate: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs text-slate-600 outline-none focus:bg-white focus:border-brand-teal" />
              
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Etiketler</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {globalLabels.map((lbl, i) =>
              <label key={i} className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg cursor-pointer hover:bg-slate-100">
                  <input
                  type="checkbox"
                  checked={workItemData.tags?.includes(lbl) || false}
                  onChange={(e) => {
                    const tags = workItemData.tags || [];
                    if (e.target.checked) {
                      setWorkItemData({ ...workItemData, tags: [...tags, lbl] });
                    } else {
                      setWorkItemData({ ...workItemData, tags: tags.filter((t) => t !== lbl) });
                    }
                  }}
                  className="cursor-pointer" />
                
                  {lbl}
                </label>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-xs font-bold text-slate-500 rounded-xl hover:bg-slate-50 transition-colors bg-transparent cursor-pointer">
              
              İptal Et
            </button>
            <button type="submit" className="premium-btn text-xs px-5 py-2">
              {submitText}
            </button>
          </div>
        </form>
      </div>
    </div>);

}
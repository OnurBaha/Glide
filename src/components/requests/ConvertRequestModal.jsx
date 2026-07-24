import React, { useState } from 'react';
import { Sparkles, X, Check } from 'lucide-react';
import { getTriageSuggestion } from '../../services/aiService';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function ConvertRequestModal({
  convertingReq,
  onClose,
  onSubmit,
  projects = [],
  people = [],
  assigneeId,
  setAssigneeId,
  targetStatus,
  setTargetStatus,
  targetPriority,
  setTargetPriority,
  dueDate,
  setDueDate,
  tagsString,
  setTagsString
}) {
  const [isTriaging, setIsTriaging] = useState(false);

  useBodyScrollLock(!!convertingReq);

  if (!convertingReq) return null;

  const handleAiTriage = async () => {
    setIsTriaging(true);
    try {
      const suggestion = await getTriageSuggestion({
        title: convertingReq.title,
        desc: convertingReq.desc,
        projects,
        people
      });

      if (suggestion.assigneeId) setAssigneeId(suggestion.assigneeId);
      if (suggestion.priority) setTargetPriority(suggestion.priority);
      if (suggestion.dueDate) setDueDate(suggestion.dueDate);
      if (suggestion.tags) setTagsString(suggestion.tags.join(', '));
    } catch (e) {
      console.error("AI Triage failed:", e);
    } finally {
      setIsTriaging(false);
    }
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl max-w-md w-full p-6 max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left flex flex-col gap-4 animate-in zoom-in-95 duration-200"
      >
        
        <div className="flex justify-between items-start border-b border-slate-100 pb-3">
          <div>
            <h4 className="text-sm font-bold text-brand-blue flex items-center gap-1.5 text-left">
              <Sparkles size={16} className="text-brand-teal animate-spin-slow" />
              Geliştirme İş Öğesine Dönüştür
            </h4>
            <p className="text-[10px] text-slate-400 mt-0.5 text-left">
              Seçilen talebi backlog'a resmi bir görev/task olarak aktarın.
            </p>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 bg-transparent border-none cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Request Context Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/40 text-left flex justify-between items-start">
          <div className="flex-1 min-w-0 pr-2">
            <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-brand-teal/10 text-brand-teal rounded-sm">
              TALEP DETAYI
            </span>
            <h5 className="text-[11px] font-bold text-slate-800 mt-1">{convertingReq.title}</h5>
            <p className="text-[9px] text-slate-500 font-light mt-0.5 line-clamp-2">{convertingReq.desc}</p>
          </div>
          <button
            type="button"
            onClick={handleAiTriage}
            disabled={isTriaging}
            className="flex-shrink-0 px-2.5 py-1.5 bg-brand-teal text-white hover:bg-brand-teal/90 rounded-lg text-[9px] font-bold flex items-center gap-1.5 cursor-pointer transition-all border-none shadow-sm select-none"
          >
            {isTriaging ? (
              <span className="w-3.5 h-3.5 border border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Sparkles size={11} className="animate-pulse" />
                <span>AI Triage</span>
              </>
            )}
          </button>
        </div>

        {/* Config Form */}
        <form onSubmit={onSubmit} className="flex flex-col gap-3 text-left">
          {/* Project display (Locked to original request project) */}
          <div className="flex flex-col gap-0.5">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Hedef Proje</span>
            <span className="text-xs font-bold text-brand-teal">
              {projects.find(p => p.id === convertingReq.projectId)?.name || 'Bilinmeyen Proje'}
            </span>
          </div>

          {/* Assignee */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-bold text-brand-teal uppercase tracking-wider">Sorumlu Kişi</label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer"
            >
              <option value="">Atanmamış (Boş Bırak)</option>
              {people.filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} ({person.role})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Target Status */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-brand-teal uppercase tracking-wider">Başlangıç Durumu</label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer"
              >
                <option value="todo">Yapılacak (Todo)</option>
                <option value="in_progress">Devam Ediyor</option>
              </select>
            </div>

            {/* Target Priority */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-brand-teal uppercase tracking-wider">Öncelik Seviyesi</label>
              <select
                value={targetPriority}
                onChange={(e) => setTargetPriority(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer"
              >
                <option value="LOW">Düşük (Low)</option>
                <option value="MEDIUM">Orta (Medium)</option>
                <option value="HIGH">Yüksek (High)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Due Date */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-brand-teal uppercase tracking-wider">Hedef Bitiş Tarihi</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer text-slate-700"
              />
            </div>

            {/* Tags */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-brand-teal uppercase tracking-wider">Etiketler (Virgülle ayır)</label>
              <input
                type="text"
                value={tagsString}
                onChange={(e) => setTagsString(e.target.value)}
                placeholder="Müşteri İsteği, Safari"
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg outline-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] rounded-lg transition-all border-none cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center gap-1.5 transition-all border-none cursor-pointer"
            >
              <Check size={14} />
              <span>Dönüştür ve Backlog'a Ekle</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function DashboardAiAssistant({ onTriggerAiReport, overdueCount = 0, activeCycleName }) {
  const summaryText = overdueCount > 0
    ? `${overdueCount} gecikmiş görev tespit edildi. AI Asistan ile önceliklendirme ve sprint risk analizi çalıştırabilirsiniz.`
    : activeCycleName
      ? `"${activeCycleName}" döngüsü için darboğaz analizi, otomatik görev oluşturma ve sprint özeti hazır.`
      : 'Çalışma alanı verileriniz üzerinden sprint özeti, risk analizi ve otomatik görev önerileri alın.';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 py-3 rounded-xl border border-indigo-200/70 dark:border-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-500/[0.06] text-left">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
          <Sparkles size={15} />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-semibold text-slate-900 dark:text-white">
            Glide AI Asistan
          </span>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
            {summaryText}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onTriggerAiReport && onTriggerAiReport('full')}
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-500/30 text-xs font-medium transition-colors cursor-pointer shrink-0"
      >
        <span>Analizi Aç</span>
        <ArrowRight size={13} />
      </button>
    </div>
  );
}

import React from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function DashboardAiAssistant({ onTriggerAiReport }) {
  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 p-6 md:p-8 text-white shadow-xl shadow-indigo-500/10 flex flex-col md:flex-row items-center justify-between gap-6 text-left">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0 shadow-inner">
          <Sparkles size={28} className="text-white animate-pulse" />
        </div>
        <div>
          <h3 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
            Glide AI Çalışma Alanı Analizi
          </h3>
          <p className="text-xs md:text-sm text-indigo-100 font-medium mt-1 max-w-2xl leading-relaxed">
            Yapay zeka "Sprint Alpha" döngüsünde 2 olası darboğaz tespit etti. Zaman çizelgesini korumak için 5 görevi yeniden dağıtmanızı öneriyor.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onTriggerAiReport && onTriggerAiReport('full')}
        className="px-6 py-3 rounded-full bg-white text-indigo-700 hover:bg-slate-100 font-extrabold text-xs tracking-wider uppercase transition-all shadow-lg hover:scale-105 cursor-pointer shrink-0 border-none flex items-center gap-2"
      >
        Önerileri İncele <ArrowRight size={14} />
      </button>
    </div>
  );
}

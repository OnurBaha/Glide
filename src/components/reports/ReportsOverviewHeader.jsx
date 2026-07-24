import React from 'react';
import { TrendingUp, AlertTriangle, Users, Calendar, Sparkles } from 'lucide-react';

export default function ReportsOverviewHeader({
  overallProgress,
  totalDoneCount,
  totalTasksCount,
  totalOverdueCount,
  busiestMember,
  activeCyclesCount,
  activeProjectsCount,
  activeWorkloadCount
}) {
  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* 4 Metric Cards Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="world-card p-4 flex items-center gap-3.5 hover:translate-y-[-2px] transition-all">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0 shadow-xs">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Genel İlerleme</span>
            <p className="text-xl font-black text-slate-900 dark:text-white">%{overallProgress}</p>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block mt-0.5">{totalDoneCount} / {totalTasksCount} Tamamlanan</span>
          </div>
        </div>

        <div className="world-card p-4 flex items-center gap-3.5 hover:translate-y-[-2px] transition-all">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 shadow-xs">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Geciken İşler</span>
            <p className="text-xl font-black text-slate-900 dark:text-white">{totalOverdueCount} İş</p>
            <span className={`text-[10px] block mt-0.5 font-bold ${totalOverdueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {totalOverdueCount > 0 ? 'Hemen müdahale gerekir' : 'Gecikme yok'}
            </span>
          </div>
        </div>

        <div className="world-card p-4 flex items-center gap-3.5 hover:translate-y-[-2px] transition-all">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-xs">
            <Users size={20} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">En Yoğun Üye</span>
            <p className="text-base font-black text-slate-900 dark:text-white truncate max-w-[130px]">
              {busiestMember ? busiestMember.name : '-'}
            </p>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block mt-0.5">
              {busiestMember ? `${busiestMember.activeCount} Aktif Görev` : 'Görev yok'}
            </span>
          </div>
        </div>

        <div className="world-card p-4 flex items-center gap-3.5 hover:translate-y-[-2px] transition-all">
          <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 shadow-xs">
            <Calendar size={20} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Aktif Sprintler</span>
            <p className="text-xl font-black text-slate-900 dark:text-white">
              {activeCyclesCount} Sprint
            </p>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block mt-0.5">Döngü başarı takibi</span>
          </div>
        </div>
      </div>

      {/* World-Class Executive Summary Banner (Futuristic Obsidian / Indigo Gradient Card) */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white rounded-3xl shadow-xl border border-indigo-500/30 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="z-10 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-2">
            <Sparkles size={13} className="animate-spin text-sky-400" /> HAFTALIK YÖNETİCİ ÖZETİ
          </div>
          <h3 className="text-2xl font-black text-white tracking-tight mb-2">Genel Proje Sağlığı Stabil</h3>
          <p className="text-xs text-slate-300 font-semibold leading-relaxed max-w-3xl">
            Aktif {activeProjectsCount} projemizde genel ilerleme oranı <strong className="text-sky-400 font-black text-sm">%{overallProgress}</strong> seviyesindedir. 
            Bu hafta <strong className="text-sky-400 font-black text-sm">{activeWorkloadCount}</strong> ekip üyesi aktif görev almaktadır. 
            Teslim tarihi geçen <strong className="text-rose-400 font-black text-sm">{totalOverdueCount}</strong> iş bulunmakta olup, gecikmelerin azaltılması için sprint hedeflerine uyulması önerilir.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 px-5 py-3 rounded-2xl z-10 text-center shrink-0 shadow-md">
          <span className="text-[10px] text-slate-300 uppercase tracking-wider font-extrabold block">Rapor Haftası</span>
          <span className="text-xs font-black text-white block mt-0.5">Temmuz 2026 (Hafta 2)</span>
        </div>
      </div>

    </div>
  );
}

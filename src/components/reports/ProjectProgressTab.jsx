import React from 'react';
import { Search, ArrowUpDown, TrendingUp, User, Building2, Calendar, CheckCircle2, Clock, Zap } from 'lucide-react';

export default function ProjectProgressTab({
  calculatedProjects = [],
  filteredProjects = [],
  projSearch,
  setProjSearch,
  onSort,
  onExport,
  formatDate
}) {
  return (
    <div className="w-full text-left animate-in fade-in duration-300">
      
      {/* MASTER BOARD CONTAINER */}
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        
        {/* Header Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                <TrendingUp size={20} />
              </span>
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Proje İlerleme & Durum Matrisi
                </h3>
                <p className="text-xs font-semibold text-slate-400">
                  Projelerinizin canlı tamamlanma oranları, görev dağılımları ve performans değerleri.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            {/* Minimalist Legend */}
            <div className="flex items-center gap-4 text-xs font-extrabold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                <span>Tamamlandı</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.6)]"></span>
                <span>Devam Eden</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                <span>Kalan</span>
              </div>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                value={projSearch}
                onChange={(e) => setProjSearch(e.target.value)}
                placeholder="Proje veya sorumlu ara..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 font-bold transition-all"
              />
            </div>
          </div>
        </div>

        {/* Master Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-3 min-w-[980px]">
            <thead>
              <tr className="text-slate-400 font-extrabold uppercase text-[11px] tracking-wider">
                <th className="py-2 px-5 w-[28%] cursor-pointer hover:text-blue-500 transition-colors" onClick={() => onSort('name')}>
                  <div className="flex items-center gap-1.5">
                    <span>PROJE DETAYLARI</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="py-2 px-5 w-[30%] cursor-pointer hover:text-blue-500 transition-colors" onClick={() => onSort('progress')}>
                  <div className="flex items-center gap-1.5">
                    <span>İLERLEME VE DURUM DAĞILIMI</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="py-2 px-5 w-[18%] text-center cursor-pointer hover:text-blue-500 transition-colors" onClick={() => onSort('total')}>
                  <div className="flex items-center justify-center gap-1.5">
                    <span>GÖREV ADEDİ</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="py-2 px-4 w-[12%] text-center cursor-pointer hover:text-blue-500 transition-colors" onClick={() => onSort('dueDate')}>
                  <div className="flex items-center justify-center gap-1.5">
                    <span>BİTİŞ TARİHİ</span>
                    <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="py-2 px-5 w-[12%] text-right">
                  <span>DURUM</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-bold">
                    Arama kriterlerinize uygun proje bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((p) => {
                  const donePct = p.total > 0 ? (p.done / p.total) * 100 : 0;
                  const inProgressPct = p.total > 0 ? (p.inProgress / p.total) * 100 : 0;
                  const todoPct = p.total > 0 ? (p.todo / p.total) * 100 : 0;

                  return (
                    <tr 
                      key={p.id} 
                      className="bg-slate-50/70 dark:bg-slate-800/40 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/30 dark:hover:bg-slate-800/90 transition-all duration-300 rounded-2xl group border border-slate-200/60 dark:border-slate-700/60 shadow-2xs hover:shadow-md"
                    >
                      
                      {/* 1. Proje Detayları (Icon, Title & User Owner Badge) */}
                      <td className="py-4 px-5 rounded-l-2xl">
                        <div className="flex items-center gap-3.5">
                          <div
                            className="w-11 h-11 rounded-2xl text-white flex items-center justify-center font-black text-base shadow-md shrink-0 ring-2 ring-white dark:ring-slate-800"
                            style={{ backgroundColor: p.color || '#3b82f6' }}
                          >
                            {p.icon || p.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex flex-col gap-1">
                            <span className="font-black text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                              {p.name}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
                              <span className="inline-flex items-center gap-1 text-slate-400">
                                <Building2 size={12} /> {p.org}
                              </span>
                              <span className="text-slate-300 dark:text-slate-600">•</span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] shadow-2xs">
                                <User size={11} className="text-blue-500" /> {p.owner}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. REVOLUTIONARY "SEGMENTED CAPSULE PULSE TRACK" */}
                      <td className="py-4 px-5">
                        <div className="flex flex-col gap-1.5 w-full max-w-[270px]">
                          {/* Micro Legend Counter Labels */}
                          <div className="flex justify-between items-center text-[10px] font-black tracking-tight">
                            <span className="text-blue-600 dark:text-blue-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {p.done} Biten
                            </span>
                            <span className="text-purple-600 dark:text-purple-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> {p.inProgress} Süreçte
                            </span>
                            <span className="text-slate-400 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></span> {p.todo} Kalan
                            </span>
                            <span className="text-slate-900 dark:text-white font-black text-xs ml-1">
                              %{p.progress}
                            </span>
                          </div>

                          {/* 3 Separate Floating Segment Capsules with Distinct Gap */}
                          <div className="flex items-center gap-1.5 w-full h-2.5">
                            <div 
                              style={{ flex: Math.max(donePct, 1.5) }} 
                              className={`h-full rounded-full transition-all duration-500 ${donePct > 0 ? 'bg-gradient-to-r from-blue-600 to-sky-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-slate-200 dark:bg-slate-700/50'}`}
                              title={`Tamamlandı: %${Math.round(donePct)} (${p.done} görev)`}
                            />
                            <div 
                              style={{ flex: Math.max(inProgressPct, 1.5) }} 
                              className={`h-full rounded-full transition-all duration-500 ${inProgressPct > 0 ? 'bg-gradient-to-r from-purple-600 to-violet-400 shadow-[0_0_8px_rgba(168,85,247,0.5)]' : 'bg-slate-200 dark:bg-slate-700/50'}`}
                              title={`Devam Eden: %${Math.round(inProgressPct)} (${p.inProgress} görev)`}
                            />
                            <div 
                              style={{ flex: Math.max(todoPct, 1.5) }} 
                              className={`h-full rounded-full transition-all duration-500 ${todoPct > 0 ? 'bg-slate-300 dark:bg-slate-600' : 'bg-slate-200 dark:bg-slate-700/50'}`}
                              title={`Kalan: %${Math.round(todoPct)} (${p.todo} görev)`}
                            />
                          </div>
                        </div>
                      </td>

                      {/* 3. Sleek Task Count Badge */}
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-1.5 rounded-2xl shadow-2xs font-extrabold text-xs text-slate-900 dark:text-white">
                          <CheckCircle2 size={13} className="text-blue-500" />
                          <span>{p.total} Toplam Görev</span>
                        </span>
                      </td>

                      {/* 4. Bitiş Tarihi */}
                      <td className="py-4 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-300 shadow-2xs">
                          <Calendar size={13} className="text-blue-500" /> {formatDate(p.dueDate)}
                        </span>
                      </td>

                      {/* 5. Health Status Badge with Pulsing Glow Dot */}
                      <td className="py-4 px-5 text-right rounded-r-2xl">
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl text-xs font-black border shadow-2xs ${
                          p.health === 'Kritik'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : p.health === 'Riskli'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                        }`}>
                          <span className={`w-2 h-2 rounded-full animate-pulse ${
                            p.health === 'Kritik' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' : p.health === 'Riskli' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                          }`}></span>
                          {p.health}
                        </span>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Download, Search, ArrowUpDown, CheckCircle2, ShieldAlert, AlertTriangle, User, Building2, Sparkles } from 'lucide-react';

export default function OverdueReportTab({
  calculatedOverdue = [],
  filteredOverdue = [],
  overdueSearch,
  setOverdueSearch,
  onSort,
  onExport,
  formatDate
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    setCurrentPage(1);
  }, [overdueSearch]);

  const totalPages = Math.ceil(filteredOverdue.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOverdue = filteredOverdue.slice(startIndex, startIndex + itemsPerPage);

  const highCount = calculatedOverdue.filter(o => o.priority === 'HIGH').length;
  const mediumCount = calculatedOverdue.filter(o => o.priority === 'MEDIUM').length;
  const lowCount = calculatedOverdue.filter(o => o.priority === 'LOW').length;
  const totalOverdue = highCount + mediumCount + lowCount;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300 text-left">
      
      {/* LEFT COLUMN: COMPACT DONUT ANALYTICS (4 Cols) */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        <div>
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 shrink-0">
              <AlertTriangle size={20} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <span>Öncelik Dağılımı</span>
                <Sparkles size={14} className="text-amber-500" />
              </h3>
              <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                Geciken işlerin kritik dağılımı.
              </p>
            </div>
          </div>

          <div className="w-full bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl p-5 flex flex-col items-center justify-center gap-5 shadow-inner">
            {totalOverdue === 0 ? (
              <div className="py-10 text-center text-slate-400 text-xs font-semibold">
                <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
                <span>Gecikmiş görev bulunmuyor.</span>
              </div>
            ) : (
              <>
                {/* Glowing Donut Chart */}
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
                    <defs>
                      <filter id="roseGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#f43f5e" floodOpacity="0.5" />
                      </filter>
                      <filter id="amberGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#f59e0b" floodOpacity="0.5" />
                      </filter>
                      <filter id="skyGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#38bdf8" floodOpacity="0.5" />
                      </filter>
                    </defs>

                    {(() => {
                      const r = 68;
                      const strokeWidth = 20;
                      const circumference = 2 * Math.PI * r;

                      const highStroke = (highCount / totalOverdue) * circumference;
                      const mediumStroke = (mediumCount / totalOverdue) * circumference;
                      const lowStroke = (lowCount / totalOverdue) * circumference;

                      let offset = 0;

                      return (
                        <g>
                          <circle
                            cx="100"
                            cy="100"
                            r={r}
                            fill="transparent"
                            stroke="rgba(148, 163, 184, 0.15)"
                            strokeWidth={strokeWidth}
                          />

                          {highCount > 0 && (
                            <circle
                              cx="100"
                              cy="100"
                              r={r}
                              fill="transparent"
                              stroke="#f43f5e"
                              strokeWidth={strokeWidth}
                              strokeDasharray={`${highStroke - 2} ${circumference}`}
                              strokeDashoffset={offset}
                              strokeLinecap="round"
                              transform="rotate(-90 100 100)"
                              filter="url(#roseGlow)"
                            />
                          )}

                          {mediumCount > 0 && (
                            (() => {
                              offset -= highStroke;
                              return (
                                <circle
                                  cx="100"
                                  cy="100"
                                  r={r}
                                  fill="transparent"
                                  stroke="#f59e0b"
                                  strokeWidth={strokeWidth}
                                  strokeDasharray={`${mediumStroke - 2} ${circumference}`}
                                  strokeDashoffset={offset}
                                  strokeLinecap="round"
                                  transform="rotate(-90 100 100)"
                                  filter="url(#amberGlow)"
                                />
                              );
                            })()
                          )}

                          {lowCount > 0 && (
                            (() => {
                              offset -= mediumStroke;
                              return (
                                <circle
                                  cx="100"
                                  cy="100"
                                  r={r}
                                  fill="transparent"
                                  stroke="#38bdf8"
                                  strokeWidth={strokeWidth}
                                  strokeDasharray={`${lowStroke - 2} ${circumference}`}
                                  strokeDashoffset={offset}
                                  strokeLinecap="round"
                                  transform="rotate(-90 100 100)"
                                  filter="url(#skyGlow)"
                                />
                              );
                            })()
                          )}
                        </g>
                      );
                    })()}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{totalOverdue}</span>
                    <span className="text-[9px] font-extrabold text-rose-500 tracking-wider uppercase flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                      Gecikmiş İş
                    </span>
                  </div>
                </div>

                {/* Priority Stat Pills */}
                <div className="grid grid-cols-3 gap-2 w-full pt-1">
                  <div className="bg-rose-500/10 border border-rose-500/30 p-2 rounded-xl flex flex-col items-center text-center">
                    <span className="text-[9px] font-extrabold text-rose-600 dark:text-rose-400 uppercase">Kritik</span>
                    <span className="text-sm font-black text-rose-600 dark:text-rose-400 mt-0.5">{highCount}</span>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/30 p-2 rounded-xl flex flex-col items-center text-center">
                    <span className="text-[9px] font-extrabold text-amber-600 dark:text-amber-400 uppercase">Orta</span>
                    <span className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5">{mediumCount}</span>
                  </div>
                  <div className="bg-sky-500/10 border border-sky-500/30 p-2 rounded-xl flex flex-col items-center text-center">
                    <span className="text-[9px] font-extrabold text-sky-600 dark:text-sky-400 uppercase">Düşük</span>
                    <span className="text-sm font-black text-sky-600 dark:text-sky-400 mt-0.5">{lowCount}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="text-[10px] font-medium text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          * Süresi geçmiş ve durumu <strong>Tamamlandı</strong> olmayan görevler listelenir.
        </div>
      </div>

      {/* RIGHT COLUMN: EXPANDED MINIMALIST TABLE (8 Cols) */}
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        
        <div>
          {/* Header Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Gecikmiş Görevler Raporu
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Süresi geçen görevler ve gecikme süreleri.
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                value={overdueSearch}
                onChange={(e) => setOverdueSearch(e.target.value)}
                placeholder="Görev veya sorumlu ara..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 font-semibold transition-all"
              />
            </div>
          </div>

          {/* Overdue Table (No horizontal scroll needed!) */}
          <div className="w-full pt-3">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-3 w-[30%] cursor-pointer hover:text-rose-500 transition-colors" onClick={() => onSort('title')}>
                    <div className="flex items-center gap-1">
                      <span>GÖREV</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                  <th className="py-2 px-3 w-[30%] cursor-pointer hover:text-rose-500 transition-colors" onClick={() => onSort('project')}>
                    <div className="flex items-center gap-1">
                      <span>PROJE</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                  <th className="py-2 px-2 text-center w-[12%]">ÖNCELİK</th>
                  <th className="py-2 px-2 text-center w-[14%]">BİTİŞ</th>
                  <th className="py-2 px-3 text-right w-[14%] cursor-pointer hover:text-rose-500 transition-colors" onClick={() => onSort('days')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>GECİKME</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOverdue.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 font-semibold text-xs">
                      Geciken görev bulunamadı.
                    </td>
                  </tr>
                ) : (
                  paginatedOverdue.map((item) => (
                    <tr
                      key={item.id}
                      className="bg-slate-50/80 dark:bg-slate-800/40 hover:bg-rose-50/50 dark:hover:bg-slate-800/80 transition-all rounded-2xl border border-slate-200/60 dark:border-slate-700/60"
                    >
                      {/* GÖREV */}
                      <td className="py-2.5 px-3 rounded-l-2xl">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate max-w-[180px]" title={item.title}>
                            {item.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                            <User size={10} className="text-rose-500 shrink-0" /> {item.assigneeName}
                          </span>
                        </div>
                      </td>

                      {/* PROJE (Full Name with Clean Truncate) */}
                      <td className="py-2.5 px-3">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5" title={item.projName || item.projectName}>
                          <Building2 size={11} className="text-slate-400 shrink-0" />
                          <span className="truncate max-w-[170px]">{item.projName || item.projectName}</span>
                        </span>
                      </td>

                      {/* ÖNCELİK */}
                      <td className="py-2.5 px-2 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase border ${
                          item.priority === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : item.priority === 'MEDIUM'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                            : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
                        }`}>
                          {item.priority === 'HIGH' ? 'KRİTİK' : item.priority === 'MEDIUM' ? 'ORTA' : 'DÜŞÜK'}
                        </span>
                      </td>

                      {/* BİTİŞ */}
                      <td className="py-2.5 px-2 text-center">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {formatDate(item.dueDate)}
                        </span>
                      </td>

                      {/* GECİKME (Minimal Single-line Pill) */}
                      <td className="py-2.5 px-3 text-right rounded-r-2xl">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold whitespace-nowrap">
                          <ShieldAlert size={12} className="shrink-0" />
                          <span>{item.days ?? item.overdueDays ?? 0} Gün</span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onExport}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 border-none cursor-pointer"
          >
            <Download size={13} />
            <span>Raporu Dışa Aktar (CSV)</span>
          </button>

          {totalPages > 1 && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl disabled:opacity-40 cursor-pointer border-none"
              >
                Önceki
              </button>
              <span>{currentPage} / {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-xl disabled:opacity-40 cursor-pointer border-none"
              >
                Sonraki
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

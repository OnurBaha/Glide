import React, { useState } from 'react';
import { Download, Search, ArrowUpDown, Repeat, Sparkles, Target, CheckCircle2, TrendingUp, Zap } from 'lucide-react';

export default function SprintCompletionTab({
  calculatedCycles = [],
  filteredCycles = [],
  cycleSearch,
  setCycleSearch,
  onSort,
  onExport,
  formatDate
}) {
  const [hoveredSprint, setHoveredSprint] = useState(null);

  const maxPointsCount = Math.max(60, ...calculatedCycles.map(c => Math.max(c.targetPoints, c.completedPoints)));

  // Calculate summary metrics for left panel KPI cards
  const totalTargetPoints = calculatedCycles.reduce((acc, c) => acc + (c.targetPoints || 0), 0);
  const totalCompletedPoints = calculatedCycles.reduce((acc, c) => acc + (c.completedPoints || 0), 0);
  const avgProgress = calculatedCycles.length > 0
    ? Math.round(calculatedCycles.reduce((acc, c) => acc + (c.progress || 0), 0) / calculatedCycles.length)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300 text-left">
      
      {/* LEFT COLUMN: COMPACT SPRINT DUAL BAR CHART + KPI CARDS (5 Cols) */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 shrink-0">
                <Repeat size={20} />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <span>Sprint Puan Dağılımı</span>
                  <Sparkles size={14} className="text-amber-500" />
                </h3>
                <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                  Hedeflenen vs Tamamlanan Sprint Puanları.
                </p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 rounded-2xl border border-slate-200/80 dark:border-slate-700 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.6)]"></span>
                <span>Hedef</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.6)]"></span>
                <span>Biten</span>
              </div>
            </div>
          </div>

          {/* Extended SVG Canvas */}
          <div className="w-full bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-3xl p-5 shadow-inner relative overflow-hidden">
            <svg viewBox="0 0 460 230" className="w-full h-auto overflow-visible">
              
              {/* Grid Lines */}
              {[0, 0.33, 0.66, 1].map((ratio, idx) => {
                const yVal = 20 + ratio * 170;
                const ptVal = Math.round(maxPointsCount * (1 - ratio));
                return (
                  <g key={idx}>
                    <line
                      x1="45"
                      y1={yVal}
                      x2="440"
                      y2={yVal}
                      stroke="#1e293b"
                      strokeWidth={1}
                      strokeDasharray={idx === 3 ? '' : '3 3'}
                    />
                    <text
                      x="35"
                      y={yVal + 4}
                      textAnchor="end"
                      fill="#64748b"
                      fontSize="10"
                      fontWeight="800"
                    >
                      {ptVal} P
                    </text>
                  </g>
                );
              })}

              {/* Sprint Dual Columns */}
              {calculatedCycles.slice(0, 4).map((c, idx) => {
                const colWidth = 18;
                const gapX = 95;
                const x = 70 + idx * gapX;

                const targetH = (c.targetPoints / maxPointsCount) * 170;
                const compH = (c.completedPoints / maxPointsCount) * 170;

                return (
                  <g
                    key={c.id}
                    onMouseEnter={() => setHoveredSprint(c)}
                    onMouseLeave={() => setHoveredSprint(null)}
                    className="group cursor-pointer select-none"
                  >
                    {/* Target Points Bar */}
                    <rect
                      x={x}
                      y={190 - targetH}
                      width={colWidth}
                      height={targetH}
                      rx="5"
                      fill="url(#targetGrad)"
                      className="transition-all hover:opacity-90"
                    />

                    {/* Completed Points Bar */}
                    <rect
                      x={x + colWidth + 4}
                      y={190 - compH}
                      width={colWidth}
                      height={compH}
                      rx="5"
                      fill="url(#sprintCompGrad)"
                      className="transition-all hover:opacity-90"
                    />

                    {/* Sprint Name Label */}
                    <text
                      x={x + colWidth}
                      y="212"
                      fill="#94a3b8"
                      fontSize="10"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      {c.name.length > 14 ? `${c.name.substring(0, 12)}...` : c.name}
                    </text>

                    {/* Percentage Label */}
                    <text
                      x={x + colWidth}
                      y={Math.max(15, 190 - Math.max(targetH, compH) - 8)}
                      fill="#c084fc"
                      fontSize="11"
                      fontWeight="900"
                      textAnchor="middle"
                    >
                      %{c.progress}
                    </text>
                  </g>
                );
              })}

              <defs>
                <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="sprintCompGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#7e22ce" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Hover / Info Box */}
          <div className="h-10 mt-3 flex items-center justify-center text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl px-4 text-center">
            {hoveredSprint ? (
              <div className="animate-in fade-in duration-150 text-slate-900 dark:text-white flex flex-wrap justify-center items-center gap-x-2">
                <span className="font-extrabold text-purple-600 dark:text-purple-400">{hoveredSprint.name}:</span>
                <span>Hedef: <strong>{hoveredSprint.targetPoints} P</strong></span>
                <span>•</span>
                <span>Tamamlanan: <strong>{hoveredSprint.completedPoints} P</strong></span>
                <span>•</span>
                <span className="text-emerald-500 font-bold">%{hoveredSprint.progress}</span>
              </div>
            ) : (
              <span className="text-slate-400">Detayları görmek için sütunların üzerine gelin.</span>
            )}
          </div>

          {/* NEW KPI SUMMARY CARDS FILLING THE BOTTOM AREA BEAUTIFULLY */}
          <div className="grid grid-cols-3 gap-2.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-sky-500/10 border border-sky-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center gap-1">
                <Target size={10} /> Hedeflenen
              </span>
              <span className="text-base font-black text-sky-600 dark:text-sky-400 mt-0.5">{totalTargetPoints} P</span>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1">
                <Zap size={10} /> Tamamlanan
              </span>
              <span className="text-base font-black text-purple-600 dark:text-purple-400 mt-0.5">{totalCompletedPoints} P</span>
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <TrendingUp size={10} /> Ort. Başarı
              </span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">%{avgProgress}</span>
            </div>
          </div>
        </div>

        <div className="text-[10px] font-semibold text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          * Sprint tamamlanma yüzdesi, story point verileri oranlanarak hesaplanır.
        </div>
      </div>

      {/* RIGHT COLUMN: EXPANDED SPRINT TABLE (7 Cols) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Sprint Performans Tablosu
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Tamamlanan ve devam eden tüm sprint verileri.
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                value={cycleSearch}
                onChange={(e) => setCycleSearch(e.target.value)}
                placeholder="Sprint veya proje ara..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-semibold transition-all"
              />
            </div>
          </div>

          <div className="w-full pt-3">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-3 w-[36%] cursor-pointer hover:text-purple-500 transition-colors" onClick={() => onSort('name')}>
                    <div className="flex items-center gap-1">
                      <span>SPRİNT</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                  <th className="py-2 px-3 text-center w-[30%]">HEDEF / BİTEN</th>
                  <th className="py-2 px-2 text-center w-[18%]">DURUM</th>
                  <th className="py-2 px-3 text-right w-[16%] cursor-pointer hover:text-purple-500 transition-colors" onClick={() => onSort('progress')}>
                    <div className="flex items-center justify-end gap-1">
                      <span>ORAN</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCycles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-400 font-semibold text-xs">
                      Sprint bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredCycles.map((c) => (
                    <tr
                      key={c.id}
                      className="bg-slate-50/80 dark:bg-slate-800/40 hover:bg-purple-50/50 dark:hover:bg-slate-800/80 transition-all rounded-2xl border border-slate-200/60 dark:border-slate-700/60"
                    >
                      {/* SPRİNT & PROJE */}
                      <td className="py-2.5 px-3 rounded-l-2xl">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate max-w-[180px]" title={c.name}>
                            {c.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[180px]">
                            {c.projName}
                          </span>
                        </div>
                      </td>

                      {/* HEDEF / BİTEN (Single Line Format - Zero Wrapping) */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          <span className="text-sky-600 dark:text-sky-400 font-extrabold">{c.targetPoints} P</span> / <span className="text-purple-600 dark:text-purple-400 font-extrabold">{c.completedPoints} P</span>
                        </span>
                      </td>

                      {/* DURUM */}
                      <td className="py-2.5 px-2 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase border ${
                          c.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                            : c.status === 'active'
                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30'
                            : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30'
                        }`}>
                          {c.status === 'completed' ? 'TAMAMLANDI' : c.status === 'active' ? 'AKTİF' : 'GELECEK'}
                        </span>
                      </td>

                      {/* ORAN */}
                      <td className="py-2.5 px-3 text-right rounded-r-2xl">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-400 text-xs font-extrabold">
                          %{c.progress}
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
            <span>Sprint Raporunu Dışa Aktar (CSV)</span>
          </button>
        </div>
      </div>

    </div>
  );
}

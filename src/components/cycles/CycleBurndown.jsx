import React from 'react';
import { TrendingDown, Activity, Sparkles, CheckCircle2, Clock, Target, ShieldAlert } from 'lucide-react';

export default function CycleBurndown({
  selectedCycle,
  totalTasks = 0,
  remainingTasks = 0,
  burndown
}) {
  if (!selectedCycle) return null;

  const completedTasks = Math.max(0, totalTasks - remainingTasks);
  const completedPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Wide 100% full-width responsive chart dimensions
  const chartWidth = 900;
  const chartHeight = 260;
  const paddingLeft = 45;
  const paddingRight = 45;
  const paddingTop = 35;
  const paddingBottom = 45;

  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  const durationDays = Math.max(1, burndown?.duration || 14);
  const currentDay = Math.min(burndown?.currentDay || 0, durationDays);

  // Ideal line start & end
  const idealStart = { x: paddingLeft, y: paddingTop };
  const idealEnd = { x: paddingLeft + innerWidth, y: paddingTop + innerHeight };

  // Calculate actual trajectory points with rounded values
  const points = (burndown?.points || []).map((p) => {
    const roundedRem = Math.round(p.remaining);
    const ratioX = p.day / durationDays;
    
    const cx = paddingLeft + ratioX * innerWidth;
    const cy = paddingTop + (1 - (totalTasks > 0 ? roundedRem / totalTasks : 0)) * innerHeight;
    
    return { ...p, remaining: roundedRem, cx, cy };
  });

  // Build smooth cubic bezier curve for actual line
  const buildSmoothPath = (pts) => {
    if (!pts || pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].cx} ${pts[0].cy}`;

    let pathStr = `M ${pts[0].cx} ${pts[0].cy}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      const cp1x = curr.cx + (next.cx - curr.cx) / 2;
      const cp1y = curr.cy;
      const cp2x = curr.cx + (next.cx - curr.cx) / 2;
      const cp2y = next.cy;
      pathStr += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.cx} ${next.cy}`;
    }
    return pathStr;
  };

  const actualLinePath = buildSmoothPath(points);

  // Area under curve path
  const lastPoint = points[points.length - 1] || idealStart;
  const areaPath = points.length > 0
    ? `${actualLinePath} L ${lastPoint.cx} ${paddingTop + innerHeight} L ${paddingLeft} ${paddingTop + innerHeight} Z`
    : '';

  // Filter X-axis tick labels to avoid crowding
  const tickCount = 6;
  const tickDays = [];
  for (let i = 0; i <= tickCount; i++) {
    const dayVal = Math.round((i / tickCount) * durationDays);
    if (!tickDays.includes(dayVal)) {
      tickDays.push(dayVal);
    }
  }

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 animate-in fade-in duration-300 text-left">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <span className="p-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20 shrink-0">
            <TrendingDown size={22} />
          </span>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <span>Sprint Kalan İş Grafiği (Burndown)</span>
              <Sparkles size={16} className="text-amber-500" />
            </h3>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Sprint hedefine olan zamansal yaklaşımlarınızı ve kalan işlerin ideal çizgideki seyrini canlı izleyin.
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-extrabold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-200/80 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-indigo-400 border-t border-dashed"></span>
            <span>İdeal İlerleme</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
            <span>Gerçekleşen</span>
          </div>
        </div>
      </div>

      {/* Analytics KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Target size={12} className="text-blue-500" /> Toplam Hedef
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{totalTasks} İş</span>
          <span className="text-[11px] font-bold text-slate-400">Sprint başındaki görev sayısı</span>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 size={12} /> Tamamlanan
          </span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{completedTasks} İş</span>
          <span className="text-[11px] font-bold text-emerald-600/80 dark:text-emerald-400/80">
            %{completedPct} sprint tamamlanması
          </span>
        </div>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <Activity size={12} /> Kalan İş
          </span>
          <span className="text-2xl font-black text-blue-600 dark:text-blue-400">{remainingTasks} İş</span>
          <span className="text-[11px] font-bold text-blue-600/80 dark:text-blue-400/80">Aktif olarak devam eden</span>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
            <Clock size={12} /> Sprint Süresi
          </span>
          <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{durationDays} Gün</span>
          <span className="text-[11px] font-bold text-amber-600/80 dark:text-amber-400/80">
            Gün {currentDay} / {durationDays} içinde
          </span>
        </div>
      </div>

      {/* Main Chart Area */}
      {totalTasks === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 font-bold bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/60 rounded-3xl">
          <ShieldAlert size={32} className="mx-auto mb-2 text-slate-400" />
          <span>Bu sprint içerisine henüz görev eklenmediği için grafik hesaplanamıyor.</span>
        </div>
      ) : (
        <div className="w-full bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-inner relative overflow-hidden">
          
          {/* Ambient Background Glow */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
            <defs>
              <linearGradient id="burndownAreaGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="burndownLineGlow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>

              <filter id="neonShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#3b82f6" floodOpacity="0.6" />
              </filter>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const yVal = paddingTop + ratio * innerHeight;
              const taskVal = Math.round(totalTasks * (1 - ratio));
              return (
                <g key={idx}>
                  <line
                    x1={paddingLeft}
                    y1={yVal}
                    x2={chartWidth - paddingRight}
                    y2={yVal}
                    stroke="#1e293b"
                    strokeWidth={1}
                    strokeDasharray={idx === 4 ? '' : '3 3'}
                  />
                  <text
                    x={paddingLeft - 12}
                    y={yVal + 4}
                    fill="#64748b"
                    fontSize="11"
                    fontWeight="800"
                    textAnchor="end"
                  >
                    {taskVal}
                  </text>
                </g>
              );
            })}

            {/* Ideal Line (Dashed) */}
            <line
              x1={idealStart.x}
              y1={idealStart.y}
              x2={idealEnd.x}
              y2={idealEnd.y}
              stroke="#818cf8"
              strokeWidth={2}
              strokeDasharray="6 6"
              strokeOpacity={0.6}
            />

            {/* Area Fill */}
            {areaPath && (
              <path d={areaPath} fill="url(#burndownAreaGlow)" />
            )}

            {/* Actual Line */}
            {actualLinePath && (
              <path
                d={actualLinePath}
                fill="none"
                stroke="url(#burndownLineGlow)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#neonShadow)"
              />
            )}

            {/* Glowing Data Circles */}
            {points.map((p, idx) => {
              const isLast = idx === points.length - 1;
              return (
                <g key={idx} className="group cursor-pointer">
                  <circle
                    cx={p.cx}
                    cy={p.cy}
                    r={isLast ? 6 : 4}
                    fill={isLast ? '#38bdf8' : '#818cf8'}
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    className="transition-all duration-300 group-hover:r-7"
                  />

                  {/* Active Tooltip Pill on Points */}
                  {isLast && (
                    <g transform={`translate(${p.cx}, ${p.cy - 22})`}>
                      <rect
                        x="-30"
                        y="-12"
                        width="60"
                        height="20"
                        rx="10"
                        fill="#2563eb"
                        className="shadow-lg"
                      />
                      <text
                        x="0"
                        y="2"
                        fill="#ffffff"
                        fontSize="9"
                        fontWeight="900"
                        textAnchor="middle"
                      >
                        {p.remaining} Kalan
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* X-Axis Day Labels */}
            {tickDays.map((dayVal) => {
              const ratioX = dayVal / durationDays;
              const xVal = paddingLeft + ratioX * innerWidth;
              return (
                <text
                  key={dayVal}
                  x={xVal}
                  y={chartHeight - 12}
                  fill="#64748b"
                  fontSize="11"
                  fontWeight="800"
                  textAnchor="middle"
                >
                  Gün {dayVal}
                </text>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

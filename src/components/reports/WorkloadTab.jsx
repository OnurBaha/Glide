import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, Search, ArrowUpDown, Users, Sparkles, CheckCircle2, Activity, Zap, AlertTriangle, ArrowRightLeft, Sliders, X, Check, Lightbulb } from 'lucide-react';
import { updateWorkItem } from '../../store/slices/workItemsSlice';

export default function WorkloadTab({
  calculatedWorkload = [],
  filteredWorkload = [],
  workloadSearch,
  setWorkloadSearch,
  onSort,
  onExport,
  workItems = [],
  people = []
}) {
  const dispatch = useDispatch();

  // Dynamic Workload Control States
  const [overloadThreshold, setOverloadThreshold] = useState(4); // Dynamic threshold for overload warning
  const [workloadFilter, setWorkloadFilter] = useState('all'); // 'all' | 'overloaded' | 'available'
  const [hoveredMember, setHoveredMember] = useState(null);
  const [rebalanceModal, setRebalanceModal] = useState({ isOpen: false, member: null });
  const [selectedTaskToReassign, setSelectedTaskToReassign] = useState('');
  const [targetMemberId, setTargetMemberId] = useState('');
  const [reassignSuccess, setReassignSuccess] = useState(false);

  // Apply quick workload status filter
  const displayedWorkload = filteredWorkload.filter((w) => {
    if (workloadFilter === 'overloaded') return (w.activeCount || 0) >= overloadThreshold;
    if (workloadFilter === 'available') return (w.activeCount || 0) < overloadThreshold;
    return true;
  });

  const maxTasksCount = Math.max(6, ...calculatedWorkload.map(w => (w.activeCount || 0) + (w.completedCount || 0)));

  const totalActive = calculatedWorkload.reduce((acc, w) => acc + (w.activeCount || 0), 0);
  const totalCompleted = calculatedWorkload.reduce((acc, w) => acc + (w.completedCount || 0), 0);
  const overloadedCount = calculatedWorkload.filter(w => (w.activeCount || 0) >= overloadThreshold).length;

  // Find busiest and lightest members for dynamic AI insight
  const busiestMember = [...calculatedWorkload].sort((a, b) => (b.activeCount || 0) - (a.activeCount || 0))[0];
  const lightestMember = [...calculatedWorkload]
    .filter(w => (w.activeCount || 0) < overloadThreshold)
    .sort((a, b) => (a.activeCount || 0) - (b.activeCount || 0))[0];

  // Handle live task re-assignment
  const handleReassignSubmit = (e) => {
    e.preventDefault();
    if (!selectedTaskToReassign || !targetMemberId) return;

    const task = workItems.find(t => t.id === selectedTaskToReassign);
    if (!task) return;

    dispatch(updateWorkItem({
      id: task.id,
      title: task.title,
      desc: task.desc || task.description || '',
      status: task.status,
      projectId: task.projectId,
      cycleId: task.cycleId,
      moduleId: task.moduleId,
      assigneeId: targetMemberId,
      priority: task.priority,
      dueDate: task.dueDate
    }));

    setReassignSuccess(true);
    setTimeout(() => {
      setReassignSuccess(false);
      setRebalanceModal({ isOpen: false, member: null });
      setSelectedTaskToReassign('');
      setTargetMemberId('');
    }, 1200);
  };

  // Get active tasks for selected overloaded member
  const memberActiveTasks = rebalanceModal.member
    ? workItems.filter(t => t.assigneeId === rebalanceModal.member.id && t.status !== 'done')
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300 text-left">
      
      {/* LEFT COLUMN: COMPACT WORKLOAD CHART + AI INSIGHTS (5 Cols) */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shrink-0">
                <Users size={20} />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <span>Ekip İş Yükü Dağılımı</span>
                  <Sparkles size={14} className="text-amber-500" />
                </h3>
                <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                  Üye başına aktif ve tamamlanan görev hacimleri.
                </p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 rounded-2xl border border-slate-200/80 dark:border-slate-700 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.6)]"></span>
                <span>Aktif</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 shadow-[0_0_6px_rgba(14,165,233,0.6)]"></span>
                <span>Biten</span>
              </div>
            </div>
          </div>

          {/* DYNAMIC CONTROL: THRESHOLD SELECTOR TOOLBAR */}
          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 mb-4 text-xs">
            <span className="font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-[11px]">
              <Sliders size={13} className="text-indigo-500" />
              <span>Aşırı Yük Eşiği:</span>
            </span>
            <div className="flex items-center gap-1">
              {[3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setOverloadThreshold(val)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer border ${
                    overloadThreshold === val
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {val}+ Görev
                </button>
              ))}
            </div>
          </div>

          {/* Clean Slate Obsidian SVG Column Canvas (Zero clutter floating text) */}
          <div className="w-full bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-3xl p-5 shadow-inner relative overflow-hidden">
            <svg viewBox="0 0 460 210" className="w-full h-auto overflow-visible">
              
              {/* Background Grid Lines */}
              {[0, 0.33, 0.66, 1].map((ratio, idx) => {
                const yVal = 20 + ratio * 150;
                const taskVal = Math.round(maxTasksCount * (1 - ratio));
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
                      {taskVal}
                    </text>
                  </g>
                );
              })}

              {/* Workload Columns (Clean Graphics - No floating messy text) */}
              {calculatedWorkload.slice(0, 5).map((w, idx) => {
                const colWidth = 22;
                const gapX = 76;
                const x = 72 + idx * gapX;

                const activeH = (w.activeCount / maxTasksCount) * 150;
                const compH = (w.completedCount / maxTasksCount) * 150;
                const isOverloaded = w.activeCount >= overloadThreshold;

                return (
                  <g
                    key={w.id}
                    onMouseEnter={() => setHoveredMember(w)}
                    onMouseLeave={() => setHoveredMember(null)}
                    className="group cursor-pointer select-none"
                  >
                    {/* Active Work Column */}
                    {activeH > 0 && (
                      <rect
                        x={x}
                        y={170 - activeH}
                        width={colWidth}
                        height={activeH}
                        rx="5"
                        fill={isOverloaded ? 'url(#overloadGrad)' : 'url(#activeGrad)'}
                        className="transition-all hover:opacity-90"
                      />
                    )}

                    {/* Completed Work Column */}
                    {compH > 0 && (
                      <rect
                        x={x + colWidth + 4}
                        y={170 - compH}
                        width={colWidth}
                        height={compH}
                        rx="5"
                        fill="url(#completedGrad)"
                        className="transition-all hover:opacity-90"
                      />
                    )}

                    {/* Member Name */}
                    <text
                      x={x + colWidth}
                      y="192"
                      fill="#94a3b8"
                      fontSize="10"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      {w.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Elite Harmonious Palette Gradients */}
              <defs>
                <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
                <linearGradient id="overloadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
                <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Hover Member Detail Banner inside dark canvas */}
            <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] font-semibold text-slate-400 text-center">
              {hoveredMember ? (
                <span className="text-white animate-in fade-in duration-150">
                  <strong className="text-indigo-400">{hoveredMember.name}:</strong> {hoveredMember.activeCount} Aktif Görev / {hoveredMember.completedCount} Tamamlandı
                  {hoveredMember.activeCount >= overloadThreshold && <span className="text-rose-400 ml-1.5 font-bold">(Aşırı Yüklü)</span>}
                </span>
              ) : (
                <span>Detayları görmek için sütunların üzerine gelin.</span>
              )}
            </div>
          </div>

          {/* KPI SUMMARY CARDS */}
          <div className="grid grid-cols-3 gap-2.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-indigo-500/10 border border-indigo-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                <Zap size={10} /> Aktif Görev
              </span>
              <span className="text-base font-black text-indigo-600 dark:text-indigo-400 mt-0.5">{totalActive}</span>
            </div>

            <div className="bg-sky-500/10 border border-sky-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-sky-600 dark:text-sky-400 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 size={10} /> Tamamlanan
              </span>
              <span className="text-base font-black text-sky-600 dark:text-sky-400 mt-0.5">{totalCompleted}</span>
            </div>

            <div className="bg-rose-500/10 border border-rose-500/30 p-2.5 rounded-2xl flex flex-col items-center text-center">
              <span className="text-[9px] font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle size={10} /> Yoğun Üye
              </span>
              <span className="text-base font-black text-rose-600 dark:text-rose-400 mt-0.5">{overloadedCount}</span>
            </div>
          </div>

          {/* AI WORKLOAD RECOMMENDATION & INSIGHTS BOX (Fills bottom area meaningfully) */}
          <div className="mt-4 p-3.5 bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-sky-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
              <Lightbulb size={16} />
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-200">
              <div className="font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1 mb-0.5">
                <span>AI Kapasite Önerisi</span>
                <Sparkles size={12} />
              </div>
              {busiestMember && busiestMember.activeCount >= overloadThreshold ? (
                <span>
                  <strong>{busiestMember.name}</strong> üzerinde <strong>{busiestMember.activeCount} aktif görev</strong> birikmiştir. İş teslimlerinin aksamaması için <em>"Görev Aktar"</em> butonunu kullanarak yükün bir kısmını {lightestMember ? <strong>{lightestMember.name}</strong> : 'müsait üyelere'} aktarmanız önerilir.
                </span>
              ) : (
                <span>
                  Ekip genelinde iş yükü belirlenen {overloadThreshold}+ görev limitleri dahilinde dengeli dağılmıştır. Müdahaleye gerek yoktur.
                </span>
              )}
            </div>
          </div>

        </div>

        <div className="text-[10px] font-semibold text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          * <strong>A</strong> aktif görev sayısını, <strong>T</strong> tamamlanan adedi gösterir. Kırmızı sütunlar {overloadThreshold}+ üzeri aşırı yükü uyarır.
        </div>
      </div>

      {/* RIGHT COLUMN: DYNAMIC WORKLOAD MANAGEMENT TABLE (7 Cols) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-5">
        <div>
          {/* Header Toolbar & Dynamic Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                Ekip Kapasite Detayları & Yeniden Dengeleme
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Üyelerin canlı kapasiteleri ve görev aktarma aksiyonları.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              {/* Quick Status Filter Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setWorkloadFilter('all')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer border-none ${
                    workloadFilter === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Tümü
                </button>
                <button
                  type="button"
                  onClick={() => setWorkloadFilter('overloaded')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer border-none ${
                    workloadFilter === 'overloaded' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Yoğunlar
                </button>
                <button
                  type="button"
                  onClick={() => setWorkloadFilter('available')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer border-none ${
                    workloadFilter === 'available' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Müsaitler
                </button>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                <input
                  type="text"
                  value={workloadSearch}
                  onChange={(e) => setWorkloadSearch(e.target.value)}
                  placeholder="Üye veya rol..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 font-semibold transition-all"
                />
              </div>
            </div>
          </div>

          <div className="w-full pt-3">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-3 w-[32%] cursor-pointer hover:text-indigo-500 transition-colors" onClick={() => onSort('name')}>
                    <div className="flex items-center gap-1">
                      <span>EKİP ÜYESİ</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                  <th className="py-2 px-2 text-center w-[18%] cursor-pointer hover:text-indigo-500 transition-colors" onClick={() => onSort('active')}>
                    <div className="flex items-center justify-center gap-1">
                      <span>AKTİF İŞLER</span>
                      <ArrowUpDown size={11} />
                    </div>
                  </th>
                  <th className="py-2 px-2 text-center w-[18%]">TAMAMLANAN</th>
                  <th className="py-2 px-2 text-center w-[16%]">DURUM</th>
                  <th className="py-2 px-3 text-right w-[16%]">AKSİYON</th>
                </tr>
              </thead>
              <tbody>
                {displayedWorkload.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 font-semibold text-xs">
                      Filtreye uygun üye bulunamadı.
                    </td>
                  </tr>
                ) : (
                  displayedWorkload.map((w) => {
                    const isOverloaded = (w.activeCount || 0) >= overloadThreshold;

                    return (
                      <tr
                        key={w.id}
                        className="bg-slate-50/80 dark:bg-slate-800/40 hover:bg-indigo-50/50 dark:hover:bg-slate-800/80 transition-all rounded-2xl border border-slate-200/60 dark:border-slate-700/60"
                      >
                        <td className="py-2.5 px-3 rounded-l-2xl">
                          <div className="flex items-center gap-2.5">
                            <img src={w.avatar} className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700 shrink-0" alt="" />
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate max-w-[130px]">
                                {w.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold truncate">
                                {w.role}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-2 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 whitespace-nowrap">
                            {w.activeCount} Görev
                          </span>
                        </td>

                        <td className="py-2.5 px-2 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30 whitespace-nowrap">
                            {w.completedCount} Biten
                          </span>
                        </td>

                        <td className="py-2.5 px-2 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border whitespace-nowrap ${
                            isOverloaded
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                              : w.activeCount >= 2
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                              : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
                          }`}>
                            {isOverloaded ? 'Aşırı Yüklü' : w.activeCount >= 2 ? 'Dengeli' : 'Müsait'}
                          </span>
                        </td>

                        {/* DYNAMIC ACTION: REBALANCE / TRANSFER TASK BUTTON */}
                        <td className="py-2.5 px-3 text-right rounded-r-2xl">
                          {isOverloaded ? (
                            <button
                              type="button"
                              onClick={() => setRebalanceModal({ isOpen: true, member: w })}
                              className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[10px] font-extrabold shadow-sm transition-all flex items-center gap-1 cursor-pointer border-none shrink-0 ml-auto"
                              title="Ekip üyesinden başkasına görev aktar"
                            >
                              <ArrowRightLeft size={11} />
                              <span>Görev Aktar</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-start pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onExport}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-2xl text-xs font-semibold transition-all flex items-center gap-1.5 border-none cursor-pointer"
          >
            <Download size={13} />
            <span>İş Yükü Raporunu İndir (CSV)</span>
          </button>
        </div>
      </div>

      {/* DYNAMIC REBALANCE TASK MODAL */}
      {rebalanceModal.isOpen && rebalanceModal.member && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl text-left space-y-5 relative">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                  <ArrowRightLeft size={18} />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Görevi Yeniden Dağıt
                  </h3>
                  <p className="text-xs font-semibold text-slate-400">
                    {rebalanceModal.member.name} isimli üyenin yükünü hafifletin.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRebalanceModal({ isOpen: false, member: null })}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-xl cursor-pointer border-none bg-transparent"
              >
                <X size={18} />
              </button>
            </div>

            {reassignSuccess ? (
              <div className="py-8 text-center space-y-2 text-emerald-600 dark:text-emerald-400 animate-in zoom-in-95 duration-200">
                <Check className="mx-auto text-emerald-500" size={36} />
                <p className="text-sm font-extrabold">Görev başarıyla aktarıldı!</p>
                <p className="text-xs font-semibold text-slate-400">Ekip iş yükü canlı olarak yeniden dengelendi.</p>
              </div>
            ) : (
              <form onSubmit={handleReassignSubmit} className="space-y-4">
                
                {/* Select Task to Reassign */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                    Aktarılacak Görev ({memberActiveTasks.length} Aktif Görev)
                  </label>
                  <select
                    value={selectedTaskToReassign}
                    onChange={(e) => setSelectedTaskToReassign(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Görev seçin...</option>
                    {memberActiveTasks.map((t) => (
                      <option key={t.id} value={t.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">
                        {t.title} ({t.priority || 'Normal'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Target Available Member */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                    Yeni Atanacak Üye
                  </label>
                  <select
                    value={targetMemberId}
                    onChange={(e) => setTargetMemberId(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Ekip üyesi seçin...</option>
                    {people
                      .filter(p => p.id !== rebalanceModal.member.id)
                      .map((p) => {
                        const count = workItems.filter(t => t.assigneeId === p.id && t.status !== 'done').length;
                        return (
                          <option key={p.id} value={p.id} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">
                            {p.name} ({count} Aktif Görev {count < overloadThreshold ? '- Müsait' : ''})
                          </option>
                        );
                      })}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setRebalanceModal({ isOpen: false, member: null })}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-bold border-none cursor-pointer hover:bg-slate-200"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={!selectedTaskToReassign || !targetMemberId}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black border-none cursor-pointer transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Görevi Aktar ve Dengelen
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

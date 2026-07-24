import React, { useState, useMemo } from 'react';
import { Calendar, CheckCircle2, Search, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react';
import { calculateProgress } from '../../utils/projectUtils';

export default function ProjectOverviewTab({ activeProject, workItems = [], people = [] }) {
  const [taskSearch, setTaskSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const projectTasks = useMemo(() => {
    return workItems.filter((t) => t.projectId === activeProject.id);
  }, [workItems, activeProject.id]);

  const todoTasks = projectTasks.filter((t) => t.status === 'todo');
  const inProgressTasks = projectTasks.filter((t) => t.status === 'in_progress');
  const doneTasks = projectTasks.filter((t) => t.status === 'done');
  const owner = people.find((p) => p.id === activeProject.ownerId) || people[0];
  const progress = calculateProgress(activeProject.id, workItems);

  // Search & Filtered Tasks
  const filteredTasks = useMemo(() => {
    if (!taskSearch.trim()) return projectTasks;
    const q = taskSearch.toLowerCase().trim();
    return projectTasks.filter((t) => 
      t.title?.toLowerCase().includes(q) ||
      t.status?.toLowerCase().includes(q) ||
      t.priority?.toLowerCase().includes(q)
    );
  }, [projectTasks, taskSearch]);

  // Pagination Math
  const totalPages = Math.ceil(filteredTasks.length / pageSize) || 1;
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedTasks = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, safeCurrentPage, pageSize]);

  const startIndex = (safeCurrentPage - 1) * pageSize + 1;
  const endIndex = Math.min(safeCurrentPage * pageSize, filteredTasks.length);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Sidebar Cards */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div className="premium-card flex flex-col gap-5 text-left">
          <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase border-b border-slate-100 dark:border-slate-800 pb-2">
            Proje Özeti
          </h3>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Açıklama</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-light leading-relaxed">
              {activeProject.desc || 'Proje açıklaması belirtilmemiş.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Proje Sahibi</span>
              <div className="flex items-center gap-2">
                {owner?.avatar ? (
                  <img src={owner.avatar} alt={owner.name} className="w-6 h-6 rounded-full object-cover ring-2 ring-slate-100" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center">
                    {owner?.name?.charAt(0)}
                  </div>
                )}
                <span className="text-xs text-slate-700 dark:text-slate-200 font-semibold">{owner?.name || 'Belirtilmedi'}</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Bitiş Tarihi</span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <Calendar size={13} className="text-slate-400" />
                <span>{activeProject.dueDate ? new Date(activeProject.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Süresiz'}</span>
              </div>
            </div>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Genel İlerleme</span>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: activeProject.color || '#6366f1'
                  }}
                />
              </div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">%{progress}</span>
            </div>
          </div>
        </div>

        <div className="premium-card text-left">
          <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase border-b border-slate-100 dark:border-slate-800 pb-2 mb-4">
            Görev Dağılımı
          </h3>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 p-3 rounded-2xl text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-semibold">Yapılacak</span>
              <span className="font-extrabold text-slate-700 dark:text-slate-200 bg-slate-200/80 dark:bg-slate-700 px-2.5 py-0.5 rounded-xl">{todoTasks.length}</span>
            </div>
            <div className="flex justify-between items-center bg-blue-50/50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 p-3 rounded-2xl text-xs">
              <span className="text-blue-700 dark:text-blue-300 font-semibold">Devam Ediyor</span>
              <span className="font-extrabold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-800 px-2.5 py-0.5 rounded-xl">{inProgressTasks.length}</span>
            </div>
            <div className="flex justify-between items-center bg-emerald-50/50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 p-3 rounded-2xl text-xs">
              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Tamamlandı</span>
              <span className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-800 px-2.5 py-0.5 rounded-xl">{doneTasks.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Task Table with Pagination */}
      <div className="lg:col-span-2 premium-card flex flex-col justify-between min-h-[460px] text-left">
        
        {/* Header & Controls Bar */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <div>
              <h3 className="text-xs font-bold text-brand-teal tracking-wider uppercase flex items-center gap-2">
                <span>Proje Görevleri</span>
                <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-full text-[11px] font-extrabold border border-indigo-200/50">
                  {projectTasks.length}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                Projede tanımlı iş öğeleri ve anlık ilerleme durumları.
              </p>
            </div>

            {/* Search & Page Size Select */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Görev ara..."
                  value={taskSearch}
                  onChange={(e) => {
                    setTaskSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200 w-36 sm:w-44 font-semibold"
                />
              </div>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                title="Sayfa Başına Görev Sayısı"
              >
                <option value={8}>8 / Sayfa</option>
                <option value={15}>15 / Sayfa</option>
                <option value={25}>25 / Sayfa</option>
                <option value={50}>50 / Sayfa</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            {projectTasks.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2.5">
                <CheckCircle2 size={36} className="text-slate-300" />
                <p className="text-xs font-semibold">Bu projede henüz görev oluşturulmamış.</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                <ListFilter size={28} className="text-slate-300" />
                <p className="text-xs font-semibold">Aramanıza uygun görev bulunamadı.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4 w-[38%]">Başlık</th>
                    <th className="py-3 px-3 text-center w-[16%]">Durum</th>
                    <th className="py-3 px-3 text-center w-[14%]">Öncelik</th>
                    <th className="py-3 px-3 text-left w-[18%]">Sorumlu</th>
                    <th className="py-3 px-4 text-right w-[14%]">Teslim Tarihi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedTasks.map((task) => {
                    const assignee = people.find((p) => p.id === task.assigneeId);
                    return (
                      <tr key={task.id} className="hover:bg-indigo-50/30 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-100">
                          {task.title}
                        </td>
                        
                        {/* Durum - Fixed whitespace-nowrap badge */}
                        <td className="py-3.5 px-3 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold whitespace-nowrap inline-flex items-center justify-center shadow-2xs border ${
                            task.status === 'done' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/60' :
                            task.status === 'in_progress' 
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/70 dark:border-blue-800/60' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/70 dark:border-slate-700'
                          }`}>
                            {task.status === 'done' ? 'Tamamlandı' :
                             task.status === 'in_progress' ? 'Devam Ediyor' : 'Yapılacak'}
                          </span>
                        </td>

                        {/* Öncelik */}
                        <td className="py-3.5 px-3 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap inline-flex items-center justify-center border ${
                            task.priority === 'HIGH' 
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800/60' :
                            task.priority === 'MEDIUM' 
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/60' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200/70 dark:border-slate-700'
                          }`}>
                            {task.priority === 'HIGH' ? 'Yüksek' :
                             task.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                          </span>
                        </td>

                        {/* Sorumlu */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            {assignee?.avatar ? (
                              <img src={assignee.avatar} alt={assignee.name} className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 shrink-0" />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[9px] font-bold flex items-center justify-center shrink-0">
                                {assignee?.name?.charAt(0)}
                              </div>
                            )}
                            <span className="text-slate-700 dark:text-slate-200 font-semibold truncate max-w-[110px]" title={assignee?.name}>
                              {assignee?.name || 'Atanmamış'}
                            </span>
                          </div>
                        </td>

                        {/* Teslim Tarihi */}
                        <td className="py-3.5 px-4 text-right text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Footer Pagination Control Bar */}
        {filteredTasks.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-xs">
            <div className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
              Toplam <span className="font-extrabold text-slate-800 dark:text-slate-200">{filteredTasks.length}</span> görevden <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{startIndex}-{endIndex}</span> arası gösteriliyor
            </div>

            <div className="flex items-center gap-1.5 select-none">
              <button
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1 text-[11px]"
              >
                <ChevronLeft size={13} />
                <span>Önceki</span>
              </button>

              <div className="flex items-center gap-1 px-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 1)
                  .map((p, idx, arr) => {
                    const prevP = arr[idx - 1];
                    const showEllipsis = prevP && p - prevP > 1;
                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && <span className="text-slate-400 px-1 font-bold">...</span>}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(p)}
                          className={`w-7 h-7 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
                            safeCurrentPage === p
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}
              </div>

              <button
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1 text-[11px]"
              >
                <span>Sonraki</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

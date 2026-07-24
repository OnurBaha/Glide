import React, { useState, useEffect } from 'react';
import { Search, Plus, AlertCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { priorityColors } from '../../utils/workItemUtils';

export default function CycleBacklog({
  backlogWorkItems = [],
  filteredBacklogItems = [],
  backlogSearchQuery,
  onSearchChange,
  onAddTaskToCycle,
  selectedCycleId,
  activeRole
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [backlogSearchQuery]);

  if (activeRole !== 'Admin' && activeRole !== 'Project Manager') return null;

  const totalPages = Math.max(1, Math.ceil(filteredBacklogItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredBacklogItems.length);
  const paginatedItems = filteredBacklogItems.slice(startIndex, endIndex);

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-5 text-left animate-in fade-in duration-300">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Sprint Backlog'u
            </h3>
            <span className="text-xs font-black bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 px-3 py-0.5 rounded-full">
              {backlogWorkItems.length} Görev
            </span>
          </div>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">
            Henüz herhangi bir döngüye veya sprint'e atanmamış iş öğeleri listesi.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Backlog'da ara..."
            value={backlogSearchQuery}
            onChange={onSearchChange}
            className="w-full text-xs font-bold pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl outline-none text-slate-900 dark:text-white placeholder-slate-400 focus:border-indigo-500 transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Backlog Items List */}
      <div className="flex flex-col gap-3 min-h-[300px]">
        {filteredBacklogItems.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 rounded-3xl text-slate-400">
            <AlertCircle size={32} className="mx-auto mb-2 text-slate-400" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {backlogSearchQuery ? 'Arama sonucu eşleşen iş öğesi bulunamadı.' : 'Sprint Backlog Temiz!'}
            </p>
            <p className="text-[11px] font-medium text-slate-400 mt-1">
              {backlogSearchQuery ? 'Arama kelimenizi değiştirmeyi deneyin.' : 'Tüm iş öğeleri aktif veya gelecek sprintlere atandı.'}
            </p>
          </div>
        ) : (
          paginatedItems.map((item) => {
            const priorityClass = priorityColors[item.priority] || priorityColors.MEDIUM;
            const priorityText = item.priority === 'HIGH' ? 'Yüksek Öncelik' : item.priority === 'MEDIUM' ? 'Orta Öncelik' : 'Düşük Öncelik';

            return (
              <div
                key={item.id}
                className="w-full p-4 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-md transition-all duration-200"
              >
                {/* Left Info */}
                <div className="flex flex-col gap-2 min-w-0 flex-1">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-snug truncate">
                    {item.title}
                  </h4>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-lg border uppercase tracking-wider ${priorityClass}`}>
                      {priorityText}
                    </span>

                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Clock size={10} className="text-slate-400" />
                      {item.status === 'todo' ? 'Yapılacak' : item.status === 'in_progress' ? 'Devam Ediyor' : 'Tamamlandı'}
                    </span>
                  </div>
                </div>

                {/* Right Action Button */}
                <button
                  type="button"
                  onClick={() => onAddTaskToCycle(item.id)}
                  disabled={!selectedCycleId}
                  title={selectedCycleId ? 'Sprint\'e Ekle' : 'Lütfen önce bir sprint seçin'}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shrink-0 ${
                    selectedCycleId
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 hover:scale-105 cursor-pointer'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Plus size={14} className="stroke-[3]" />
                  <span>Sprint'e Ekle</span>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {filteredBacklogItems.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
          <span className="text-slate-400 text-[11px]">
            Gösterilen: <span className="text-slate-900 dark:text-white font-black">{startIndex + 1} - {endIndex}</span> / Toplam <span className="text-indigo-600 dark:text-indigo-400 font-black">{filteredBacklogItems.length}</span> İş Öğesi
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-xl text-xs font-black">
              Sayfa {safePage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

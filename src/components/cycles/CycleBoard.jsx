import React, { useState } from 'react';
import { CheckSquare, Square, ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react';

export default function CycleBoard({
  cycleWorkItems = [],
  projects = [],
  people = [],
  selectedItemIds = [],
  activeRole,
  currentUser,
  draggedOverColumn,
  onSelectItem,
  onStatusChange,
  onAssigneeChange,
  onEditClick,
  onRemoveFromCycle,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragEnter,
  onDrop,
  onCardClick,
  statuses = []
}) {
  const [columnPages, setColumnPages] = useState({});
  const ITEMS_PER_PAGE = 10;

  const handlePageChange = (colId, newPage) => {
    setColumnPages((prev) => ({ ...prev, [colId]: newPage }));
  };

  const getVibrantDotColor = (col) => {
    const id = col.id?.toLowerCase() || '';
    const name = col.name?.toLowerCase() || '';
    if (id === 'todo' || name.includes('yapılacak')) return 'bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.8)]';
    if (id === 'in_progress' || name.includes('devam')) return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]';
    if (id === 'done' || name.includes('tamamlan')) return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]';
    
    return 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]';
  };

  return (
    <div className="flex flex-col gap-3 text-left">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-indigo-600 dark:text-indigo-400 tracking-wider uppercase">
          Döngü İş Öğeleri Panosu
        </h3>
      </div>

      <div 
        className="grid gap-4 w-full items-stretch overflow-x-auto pb-4 text-left"
        style={{ gridTemplateColumns: `repeat(${statuses.length || 3}, minmax(320px, 1fr))` }}
      >
        {statuses.map((col) => {
          const colItems = cycleWorkItems.filter(item => item.status === col.id);
          const isDraggedOver = draggedOverColumn === col.id;

          const totalPages = Math.max(1, Math.ceil(colItems.length / ITEMS_PER_PAGE));
          const currentPage = Math.min(columnPages[col.id] || 1, totalPages);
          const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
          const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, colItems.length);
          const displayItems = colItems.slice(startIndex, endIndex);

          return (
            <div
              key={col.id}
              onDragOver={(e) => onDragOver(e, col.id)}
              onDragEnter={(e) => onDragEnter(e, col.id)}
              onDragLeave={() => onDragEnter(null, null)}
              onDrop={(e) => onDrop(e, col.id)}
              className={`flex flex-col justify-between h-full rounded-3xl border transition-all duration-200 ${
                isDraggedOver
                  ? 'bg-indigo-500/10 border-dashed border-indigo-400 shadow-inner'
                  : 'bg-slate-100/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div>
                {/* Column Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-t-3xl">
                  <div className="flex items-center gap-3">
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${getVibrantDotColor(col)}`}></span>
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">{col.name}</span>
                  </div>
                  <span className="text-[10px] font-black bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 rounded-full shadow-2xs">
                    {colItems.length}
                  </span>
                </div>

                {/* Column Cards Container */}
                <div className="p-4 space-y-3.5 no-scrollbar min-h-[300px]">
                  {colItems.length === 0 ? (
                    <div className="py-12 text-center text-[10px] font-semibold text-slate-400 italic border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-900/40">
                      Görev bulunmuyor
                    </div>
                  ) : (
                    displayItems.map((item) => {
                      const itemProject = projects.find((p) => p.id === item.projectId);
                      const itemAssignee = people.find((p) => p.id === item.assigneeId);
                      const isSelected = selectedItemIds.includes(item.id);
                      const canDrag = activeRole === 'Admin' || activeRole === 'Project Manager';

                      return (
                        <div
                          key={item.id}
                          draggable={canDrag}
                          onDragStart={(e) => onDragStart(e, item.id)}
                          onDragEnd={onDragEnd}
                          onClick={(e) => {
                            if (onCardClick && !e.target.closest('button, select, input, img')) {
                              onCardClick(item);
                            }
                          }}
                          style={{ borderLeftColor: itemProject?.color || '#6366f1' }}
                          className={`bg-white dark:bg-slate-800/90 rounded-2xl p-3.5 border border-l-4 border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-500/50 transition-all cursor-grab active:cursor-grabbing relative flex flex-col justify-between group min-h-[120px] ${
                            isSelected ? 'ring-2 ring-indigo-500/50 bg-indigo-500/5' : 'shadow-2xs'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-700/50">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectItem(item.id)}
                                className="text-slate-400 hover:text-indigo-500 transition-colors cursor-pointer bg-transparent border-none p-0 flex-shrink-0"
                              >
                                {isSelected ? (
                                  <CheckSquare size={13} className="text-indigo-500 fill-indigo-500/20" />
                                ) : (
                                  <Square size={13} className="opacity-40 group-hover:opacity-100" />
                                )}
                              </button>

                              {itemProject && (
                                <span
                                  className="text-[9px] font-black px-2 py-0.5 rounded-lg text-white shadow-2xs truncate max-w-[170px]"
                                  style={{ backgroundColor: itemProject.color || '#6366f1' }}
                                  title={itemProject.name}
                                >
                                  {itemProject.name}
                                </span>
                              )}
                            </div>

                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full flex-shrink-0 border uppercase tracking-wider ${
                              item.priority === 'HIGH' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' :
                              item.priority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' :
                              'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30'
                            }`}>
                              {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 mb-2">
                            {item.title}
                          </h4>

                          {itemAssignee && (
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100 dark:border-slate-700/40 mt-auto">
                              <img src={itemAssignee.avatar} alt={itemAssignee.name} className="w-4 h-4 rounded-full" />
                              <span className="truncate">{itemAssignee.name}</span>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Column Pagination Footer - Perfectly Aligned Bottom */}
              {colItems.length > 0 && (
                <div className="flex items-center justify-between p-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-b-3xl text-xs font-bold mt-auto">
                  <span className="text-slate-400 text-[10px]">
                    {startIndex + 1}-{endIndex} / {colItems.length}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handlePageChange(col.id, Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft size={12} />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(col.id, pageNum)}
                        className={`w-6 h-6 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center justify-center ${
                          currentPage === pageNum
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => handlePageChange(col.id, Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

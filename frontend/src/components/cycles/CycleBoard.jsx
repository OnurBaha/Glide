import React, { useState } from 'react';
import { CheckSquare, Square, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';

export default function CycleBoard({
  cycleWorkItems = [],
  projects = [],
  people = [],
  selectedItemIds = [],
  activeRole,
  draggedOverColumn,
  onSelectItem,
  onEditClick,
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

  const getDotColor = (col) => {
    const id = col.id?.toLowerCase() || '';
    const name = col.name?.toLowerCase() || '';
    if (id === 'todo' || name.includes('yapılacak')) return 'bg-sky-500';
    if (id === 'in_progress' || name.includes('devam')) return 'bg-amber-500';
    if (id === 'done' || name.includes('tamamlan')) return 'bg-emerald-500';
    if (id === 'review' || name.includes('inceleme')) return 'bg-purple-500';
    if (id === 'backlog') return 'bg-slate-400';
    return 'bg-indigo-500';
  };

  return (
    <div
      className="grid gap-4 w-full items-stretch overflow-x-auto pb-4 text-left"
      style={{ gridTemplateColumns: `repeat(${statuses.length || 4}, minmax(260px, 1fr))` }}
    >
      {statuses.map((col) => {
        const colItems = cycleWorkItems.filter((item) => item.status === col.id);
        const isDraggedOver = draggedOverColumn === col.id;

        const totalPages = Math.max(1, Math.ceil(colItems.length / ITEMS_PER_PAGE));
        const currentPage = Math.min(columnPages[col.id] || 1, totalPages);
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, colItems.length);
        const displayItems = colItems.slice(startIndex, endIndex);

        return (
          <div
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              if (onDragOver) onDragOver(e, col.id);
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              if (onDragEnter) onDragEnter(e, col.id);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget) && onDragEnter) {
                onDragEnter(null, null);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (onDrop) onDrop(e, col.id);
            }}
            className={`flex flex-col h-full rounded-xl border transition-colors ${
              isDraggedOver
                ? 'border-indigo-400 dark:border-indigo-500/70 bg-indigo-50/40 dark:bg-indigo-500/[0.06]'
                : 'border-slate-200/70 dark:border-slate-800/80 bg-slate-50/60 dark:bg-white/[0.02]'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200/60 dark:border-slate-800/70">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${getDotColor(col)}`} />
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {col.name}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                {colItems.length}
              </span>
            </div>

            {/* Items */}
            <div className="p-2.5 space-y-2 flex-1 min-h-[280px]">
              {colItems.length === 0 ? (
                <div className="flex items-center justify-center h-24 text-[11px] text-slate-400 dark:text-slate-600 border border-dashed border-slate-200/80 dark:border-slate-800 rounded-lg">
                  Görev yok
                </div>
              ) : (
                displayItems.map((item) => {
                  const itemProject = projects.find((p) => p.id === item.projectId);
                  const itemAssignee = people.find((p) => p.id === item.assigneeId);
                  const isSelected = selectedItemIds.includes(item.id);
                  const canDrag = activeRole !== 'Guest';

                  const priorityTone =
                    item.priority === 'HIGH'
                      ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
                      : item.priority === 'MEDIUM'
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10'
                        : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';

                  return (
                    <div
                      key={item.id}
                      draggable={canDrag}
                      onDragStart={(e) => onDragStart && onDragStart(e, item.id)}
                      onDragEnd={onDragEnd}
                      onClick={(e) => {
                        if (onCardClick && !e.target.closest('button, select, input, img')) {
                          onCardClick(item);
                        }
                      }}
                      className={`group bg-white dark:bg-[#11141c] rounded-lg p-3 border transition-colors ${
                        canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                      } ${
                        isSelected
                          ? 'border-indigo-500 ring-1 ring-indigo-500/30'
                          : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {canDrag && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectItem && onSelectItem(item.id);
                              }}
                              className="text-slate-300 dark:text-slate-600 hover:text-indigo-500 bg-transparent border-0 p-0 cursor-pointer shrink-0"
                            >
                              {isSelected ? <CheckSquare size={13} className="text-indigo-500" /> : <Square size={13} />}
                            </button>
                          )}
                          {itemProject && (
                            <>
                              <span
                                className="w-2 h-2 rounded-xs shrink-0"
                                style={{ backgroundColor: itemProject.color || '#4f46e5' }}
                              />
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {itemProject.name}
                              </span>
                            </>
                          )}
                        </div>

                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${priorityTone}`}>
                          {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                        </span>
                      </div>

                      <h4 className="text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {item.title}
                      </h4>

                      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/70">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {itemAssignee?.avatar ? (
                            <img
                              src={itemAssignee.avatar}
                              alt={itemAssignee.name}
                              className="w-5 h-5 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[9px] font-semibold shrink-0">
                              {itemAssignee?.name?.charAt(0) || '?'}
                            </div>
                          )}
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {itemAssignee?.name || 'Atanmamış'}
                          </span>
                        </div>

                        {canDrag && onEditClick && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditClick(item);
                            }}
                            className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity bg-transparent border-0 cursor-pointer rounded"
                            title="Düzenle"
                          >
                            <Pencil size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Pagination only if > 1 page */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-3 py-2 border-t border-slate-200/60 dark:border-slate-800/70 mt-auto">
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {startIndex + 1}-{endIndex} / {colItems.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handlePageChange(col.id, Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePageChange(col.id, Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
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
  );
}

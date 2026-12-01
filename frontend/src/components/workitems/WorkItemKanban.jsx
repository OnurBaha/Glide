import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import WorkItemCard from './WorkItemCard';
import { statuses as defaultStatuses } from '../../utils/workItemUtils';

export default function WorkItemKanban({
  sortedItems = [],
  workItems = [],
  selectedItemIds = [],
  draggedOverColumn,
  onSelectItem,
  onEditClick,
  onDeleteItem,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragEnter,
  onDrop,
  onCardClick,
  kanbanColumns = [],
  onColumnReorder
}) {
  const [columnPages, setColumnPages] = useState({});
  const ITEMS_PER_PAGE = 10;

  const itemsToRender = workItems.length > 0 ? workItems : sortedItems;
  const columnsToRender = kanbanColumns && kanbanColumns.length > 0 ? kanbanColumns : defaultStatuses;

  const handleColDragStart = (e, index) => {
    e.dataTransfer.setData('colIndex', index.toString());
  };

  const handleColDrop = (e, dropIndex) => {
    const dragIndexStr = e.dataTransfer.getData('colIndex');
    if (dragIndexStr !== '') {
      const dragIndex = parseInt(dragIndexStr, 10);
      if (dragIndex !== dropIndex) {
        const newCols = [...columnsToRender];
        const [moved] = newCols.splice(dragIndex, 1);
        newCols.splice(dropIndex, 0, moved);
        if (onColumnReorder) onColumnReorder(newCols);
      }
    }
  };

  const getStatusDotColor = (col) => {
    const id = col.id?.toLowerCase() || '';
    const name = col.name?.toLowerCase() || '';
    if (id === 'todo' || name.includes('yapılacak')) return 'bg-sky-500';
    if (id === 'in_progress' || name.includes('devam')) return 'bg-amber-500';
    if (id === 'done' || name.includes('tamamlan')) return 'bg-emerald-500';
    if (id === 'backlog') return 'bg-slate-400';
    if (id === 'review' || name.includes('inceleme')) return 'bg-purple-500';
    return 'bg-indigo-500';
  };

  return (
    <div
      className="grid gap-4 w-full items-stretch overflow-x-auto pb-4 text-left"
      style={{ gridTemplateColumns: `repeat(${columnsToRender.length || 4}, minmax(280px, 1fr))` }}
    >
      {columnsToRender.map((col, index) => {
        const colItems = itemsToRender.filter((item) => item.status === col.id);
        const isDraggedOver = draggedOverColumn === col.id;

        const totalPages = Math.max(1, Math.ceil(colItems.length / ITEMS_PER_PAGE));
        const safePage = Math.min(columnPages[col.id] || 1, totalPages);
        const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
        const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, colItems.length);
        const displayItems = colItems.slice(startIndex, endIndex);

        return (
          <div
            key={col.id}
            draggable={Boolean(onColumnReorder)}
            onDragStart={(e) => onColumnReorder && handleColDragStart(e, index)}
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
              const colIndex = e.dataTransfer.getData('colIndex');
              if (colIndex !== '') {
                handleColDrop(e, index);
              } else if (onDrop) {
                onDrop(e, col.id);
              }
            }}
            className={`flex flex-col h-full rounded-xl border transition-colors ${
              isDraggedOver
                ? 'border-indigo-400 dark:border-indigo-500/70 bg-indigo-50/40 dark:bg-indigo-500/[0.06]'
                : 'border-slate-200/70 dark:border-slate-800/80 bg-slate-50/60 dark:bg-white/[0.02]'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200/60 dark:border-slate-800/70">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotColor(col)}`} />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                  {col.name}
                </span>
              </div>

              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                {colItems.length}
              </span>
            </div>

            {/* Cards List */}
            <div className="p-2.5 space-y-2 flex-1 min-h-[320px]">
              {colItems.length === 0 ? (
                <div className="flex items-center justify-center h-28 text-slate-400 dark:text-slate-600 text-[11px] border border-dashed border-slate-200/80 dark:border-slate-800 rounded-lg">
                  Görev yok
                </div>
              ) : (
                displayItems.map((item) => (
                  <WorkItemCard
                    key={item.id}
                    item={item}
                    selectedItemIds={selectedItemIds}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onCardClick={onCardClick}
                    onSelectItem={onSelectItem}
                    onEditClick={onEditClick}
                    onDeleteItem={onDeleteItem}
                  />
                ))
              )}
            </div>

            {/* Pagination Footer (only when >1 page) */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-3 py-2 border-t border-slate-200/60 dark:border-slate-800/70 mt-auto">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                  {startIndex + 1}-{endIndex} / {colItems.length}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setColumnPages((prev) => ({ ...prev, [col.id]: Math.max(1, safePage - 1) }))}
                    disabled={safePage === 1}
                    className="p-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setColumnPages((prev) => ({ ...prev, [col.id]: Math.min(totalPages, safePage + 1) }))}
                    disabled={safePage === totalPages}
                    className="p-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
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

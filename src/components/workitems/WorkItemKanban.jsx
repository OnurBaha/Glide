import React, { useState } from 'react';
import { FolderKanban, ChevronLeft, ChevronRight } from 'lucide-react';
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
        const newCols = [...kanbanColumns];
        const [moved] = newCols.splice(dragIndex, 1);
        newCols.splice(dropIndex, 0, moved);
        if (onColumnReorder) onColumnReorder(newCols);
      }
    }
  };

  const getVibrantDotColor = (col) => {
    const id = col.id?.toLowerCase() || '';
    const name = col.name?.toLowerCase() || '';
    if (id === 'todo' || name.includes('yapılacak')) return 'bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.8)]';
    if (id === 'in_progress' || name.includes('devam')) return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]';
    if (id === 'done' || name.includes('tamamlan')) return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]';

    if (col.color?.includes('purple')) return 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]';
    if (col.color?.includes('rose') || col.color?.includes('red')) return 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]';
    if (col.color?.includes('blue')) return 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]';

    return 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]';
  };

  return (
    <div
      className="grid gap-6 w-full items-stretch overflow-x-auto pb-6 text-left"
      style={{ gridTemplateColumns: `repeat(${columnsToRender.length || 5}, minmax(320px, 1fr))` }}>
      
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
            draggable
            onDragStart={(e) => handleColDragStart(e, index)}
            onDragOver={(e) => {
              e.preventDefault();
              onDragOver(e, col.id);
            }}
            onDragEnter={(e) => onDragEnter(e, col.id)}
            onDragLeave={() => onDragEnter(null, null)}
            onDrop={(e) => {
              const colIndex = e.dataTransfer.getData('colIndex');
              if (colIndex !== '') {
                handleColDrop(e, index);
              } else {
                onDrop(e, col.id);
              }
            }}
            className={`flex flex-col justify-between h-full bg-slate-100/80 dark:bg-slate-900/70 rounded-3xl border transition-all duration-200 cursor-grab active:cursor-grabbing ${
            isDraggedOver ? 'border-dashed border-sky-400 bg-sky-500/10 shadow-inner' : 'border-slate-200/80 dark:border-slate-800'}`
            }>
            

            <div>
              <div className="flex justify-between items-center px-5 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800 rounded-t-3xl">
                <div className="flex items-center gap-3">
                  <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${getVibrantDotColor(col)}`}></span>
                  <span className="font-black text-xs text-slate-900 dark:text-white uppercase tracking-wider">{col.name}</span>
                </div>

                  <span className="text-xs font-black px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-full shadow-2xs">
                    {colItems.length}
                  </span>
              </div>

  
              <div className="p-5 space-y-4 no-scrollbar min-h-[350px]">
                {colItems.length === 0 ?
                <div className="flex flex-col items-center justify-center py-24 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-900/40">
                    <FolderKanban size={28} className="opacity-30 mb-2 text-slate-400" />
                    <span className="text-xs font-semibold">Bu alanda henüz görev yok</span>
                  </div> :

                displayItems.map((item) => {
                  return (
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
                  );

                })
                }
              </div>
            </div>


            {colItems.length > 0 &&
            <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/60 dark:border-slate-800 rounded-b-3xl gap-2 mt-auto">
                <span className="text-slate-400 text-[11px] font-extrabold">
                  <span className="text-slate-900 dark:text-white font-black">{startIndex + 1}-{endIndex}</span> / Toplam <span className="text-indigo-600 dark:text-indigo-400 font-black">{colItems.length}</span>
                </span>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                  type="button"
                  onClick={() => setColumnPages((prev) => ({ ...prev, [col.id]: Math.max(1, safePage - 1) }))}
                  disabled={safePage === 1}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Önceki Sayfa">
                  
                    <ChevronLeft size={13} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) =>
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setColumnPages((prev) => ({ ...prev, [col.id]: pageNum }))}
                  className={`w-7 h-7 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
                  safePage === pageNum ?
                  'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-105' :
                  'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'}`
                  }>
                  
                      {pageNum}
                    </button>
                )}

                  <button
                  type="button"
                  onClick={() => setColumnPages((prev) => ({ ...prev, [col.id]: Math.min(totalPages, safePage + 1) }))}
                  disabled={safePage === totalPages}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                  title="Sonraki Sayfa">
                  
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            }
          </div>);

      })}
    </div>);

}
import React, { useState } from 'react';
import {
  FolderKanban, CheckSquare, Square, Tag, Pencil, Trash2, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function WorkItemKanban({
  sortedItems = [],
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
  onDeleteItem,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragEnter,
  onDrop,
  onCardClick,
  onDueDateChange,
  kanbanColumns = [],
  onColumnReorder
}) {
  const [columnPages, setColumnPages] = useState({});
  const ITEMS_PER_PAGE = 10;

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
      style={{ gridTemplateColumns: `repeat(${kanbanColumns.length || 3}, minmax(380px, 1fr))` }}
    >
      {kanbanColumns.map((col, index) => {
        const colItems = sortedItems.filter((item) => item.status === col.id);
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
              isDraggedOver ? 'border-dashed border-sky-400 bg-sky-500/10 shadow-inner' : 'border-slate-200/80 dark:border-slate-800'
            }`}
          >
            {/* Column Top Header */}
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

              {/* Column Cards Container - Scrollbar-Free Equal Height */}
              <div className="p-5 space-y-4 no-scrollbar min-h-[350px]">
                {colItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/40 dark:bg-slate-900/40">
                    <FolderKanban size={28} className="opacity-30 mb-2 text-slate-400" />
                    <span className="text-xs font-semibold">Bu alanda henüz görev yok</span>
                  </div>
                ) : (
                  displayItems.map((item) => {
                    const itemProject = projects.find((p) => p.id === item.projectId);
                    const itemAssignee = people.find((p) => p.id === item.assigneeId);
                    const isSelected = selectedItemIds.includes(item.id);
                    const isGuest = activeRole === 'Guest';
                    const canEditOrDelete = !isGuest && (activeRole === 'Admin' ||
                      activeRole === 'Project Manager' ||
                      (activeRole === 'Member' && (item.assigneeId === currentUser?.id || item.creatorId === currentUser?.id)));

                    return (
                      <div
                        key={item.id}
                        draggable={!isGuest}
                        onDragStart={(e) => {
                          e.stopPropagation(); 
                          onDragStart(e, item.id);
                        }}
                        onDragEnd={onDragEnd}
                        onClick={(e) => {
                          if (onCardClick && !e.target.closest('button, select, input, img')) {
                            onCardClick(item);
                          }
                        }}
                        style={{ borderLeftColor: itemProject?.color || '#6366f1' }}
                        className={`bg-white dark:bg-slate-800 rounded-2xl p-4 border border-l-4 border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-500/50 transition-all shadow-2xs hover:shadow-md ${isGuest ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'} relative flex flex-col justify-between min-h-[135px] group ${isSelected ? 'ring-2 ring-indigo-500/50 bg-indigo-500/5' : ''
                          }`}
                      >
                        {/* Card Top Header */}
                        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-700/50">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {!isGuest && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectItem(item.id);
                                }}
                                className="text-slate-300 hover:text-indigo-500 transition-colors bg-transparent border-none cursor-pointer p-0.5"
                              >
                                {isSelected ? (
                                  <CheckSquare size={14} className="text-indigo-500 fill-indigo-500/10" />
                                ) : (
                                  <Square size={14} />
                                )}
                              </button>
                            )}
                            <span
                              className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white shadow-2xs truncate max-w-[190px]"
                              style={{ backgroundColor: itemProject?.color || '#6366f1' }}
                            >
                              {itemProject?.name || 'Proje Yok'}
                            </span>
                          </div>

                          <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                            item.priority === 'HIGH' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' :
                            item.priority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' :
                            'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30'
                          }`}>
                            {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                          </span>
                        </div>

                        {/* Card Body Title & Description */}
                        <div className="mb-3 text-left">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-indigo-500 transition-colors">
                            {item.title}
                          </h4>
                          {item.desc && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-medium">
                              {item.desc}
                            </p>
                          )}
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {item.tags.map((t, idx) => (
                                <span key={idx} className="text-[8px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                  <Tag size={8} /> {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Card Footer Assignee & Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/50 mt-auto">
                          <div className="flex items-center gap-1.5">
                            {itemAssignee?.avatar ? (
                              <img src={itemAssignee.avatar} alt={itemAssignee.name} className="w-5 h-5 rounded-full object-cover border border-slate-200 dark:border-slate-700" title={itemAssignee.name} />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-[8px] font-extrabold">
                                {itemAssignee?.name?.charAt(0) || '?'}
                              </div>
                            )}
                            <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[110px]">
                              {itemAssignee?.name || 'Atanmamış'}
                            </span>
                          </div>

                          {canEditOrDelete && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditClick(item);
                                }}
                                className="p-1 text-slate-400 hover:text-indigo-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border-none bg-transparent cursor-pointer"
                                title="Düzenle"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteItem(item.id);
                                }}
                                className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border-none bg-transparent cursor-pointer"
                                title="Sil"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bottom Footer Perfectly Aligned across all Columns */}
            {colItems.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between px-5 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/60 dark:border-slate-800 rounded-b-3xl gap-2 mt-auto">
                <span className="text-slate-400 text-[11px] font-extrabold">
                  <span className="text-slate-900 dark:text-white font-black">{startIndex + 1}-{endIndex}</span> / Toplam <span className="text-indigo-600 dark:text-indigo-400 font-black">{colItems.length}</span>
                </span>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setColumnPages(prev => ({ ...prev, [col.id]: Math.max(1, safePage - 1) }))}
                    disabled={safePage === 1}
                    className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                    title="Önceki Sayfa"
                  >
                    <ChevronLeft size={13} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setColumnPages(prev => ({ ...prev, [col.id]: pageNum }))}
                      className={`w-7 h-7 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center ${
                        safePage === pageNum
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-105'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setColumnPages(prev => ({ ...prev, [col.id]: Math.min(totalPages, safePage + 1) }))}
                    disabled={safePage === totalPages}
                    className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all"
                    title="Sonraki Sayfa"
                  >
                    <ChevronRight size={13} />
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

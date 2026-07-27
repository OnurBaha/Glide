import React from 'react';
import { CheckSquare, Square, Tag, Pencil, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';

export default function WorkItemCard({
  item,
  selectedItemIds,
  onDragStart,
  onDragEnd,
  onCardClick,
  onSelectItem,
  onEditClick,
  onDeleteItem
}) {
  const projects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const { currentUser, activeRole } = useSelector((state) => state.auth);
  const itemProject = projects.find((p) => p.id === item.projectId);
  const itemAssignee = people.find((p) => p.id === item.assigneeId);
  const isSelected = selectedItemIds.includes(item.id);
  const isGuest = activeRole === 'Guest';
  const canEditOrDelete = !isGuest && (activeRole === 'Admin' ||
  activeRole === 'Project Manager' ||
  activeRole === 'Member' && (item.assigneeId === currentUser?.id || item.creatorId === currentUser?.id));

  return (
    <div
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
      className={`bg-white dark:bg-slate-800 rounded-2xl p-4 border border-l-4 border-slate-200/80 dark:border-slate-700/60 hover:border-indigo-500/50 transition-all shadow-2xs hover:shadow-md ${isGuest ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'} relative flex flex-col justify-between min-h-[135px] group ${isSelected ? 'ring-2 ring-indigo-500/50 bg-indigo-500/5' : ''}`
      }>
      
      <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-700/50">
        <div className="flex items-center gap-1.5 min-w-0">
          {!isGuest &&
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(item.id);
          }}
          className="text-slate-300 hover:text-indigo-500 transition-colors bg-transparent border-none cursor-pointer p-0.5">
          
              {isSelected ?
          <CheckSquare size={14} className="text-indigo-500 fill-indigo-500/10" /> :
          <Square size={14} />
          }
            </button>
        }
          <span
          className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white shadow-2xs truncate max-w-[190px]"
          style={{ backgroundColor: itemProject?.color || '#6366f1' }}>
          
            {itemProject?.name || 'Proje Yok'}
          </span>
        </div>

        <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
      item.priority === 'HIGH' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' :
      item.priority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' :
      'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30'}`
      }>
          {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
        </span>
      </div>

      <div className="mb-3 text-left">
        <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-indigo-500 transition-colors">
          {item.title}
        </h4>
        {item.desc &&
      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 font-medium">
            {item.desc}
          </p>
      }
        {item.tags && item.tags.length > 0 &&
      <div className="flex flex-wrap gap-1 mt-2">
            {item.tags.map((t, idx) =>
        <span key={idx} className="text-[8px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <Tag size={8} /> {t}
              </span>
        )}
          </div>
      }
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/50 mt-auto">
        <div className="flex items-center gap-1.5">
          {itemAssignee?.avatar ?
        <img src={itemAssignee.avatar} alt={itemAssignee.name} className="w-5 h-5 rounded-full object-cover border border-slate-200 dark:border-slate-700" title={itemAssignee.name} /> :

        <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-[8px] font-extrabold">
              {itemAssignee?.name?.charAt(0) || '?'}
            </div>
        }
          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[110px]">
            {itemAssignee?.name || 'Atanmamış'}
          </span>
        </div>

        {canEditOrDelete &&
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditClick(item);
          }}
          className="p-1 text-slate-400 hover:text-indigo-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border-none bg-transparent cursor-pointer"
          title="Düzenle">
          
              <Pencil size={13} />
            </button>
            <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteItem(item.id);
          }}
          className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-all border-none bg-transparent cursor-pointer"
          title="Sil">
          
              <Trash2 size={13} />
            </button>
          </div>
      }
      </div>
    </div>
  );
}

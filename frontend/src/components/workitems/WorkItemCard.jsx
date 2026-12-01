import React from 'react';
import { CheckSquare, Square, Pencil, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';

export default function WorkItemCard({
  item,
  selectedItemIds = [],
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
  const canEditOrDelete = !isGuest && (
    activeRole === 'Admin' ||
    activeRole === 'Project Manager' ||
    (activeRole === 'Member' && (item.assigneeId === currentUser?.id || item.creatorId === currentUser?.id))
  );

  const priorityLabel = item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük';
  const priorityTone =
    item.priority === 'HIGH'
      ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
      : item.priority === 'MEDIUM'
        ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10'
        : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';

  return (
    <div
      draggable={!isGuest}
      onDragStart={(e) => {
        e.stopPropagation();
        if (onDragStart) onDragStart(e, item.id);
      }}
      onDragEnd={onDragEnd}
      onClick={(e) => {
        if (onCardClick && !e.target.closest('button, select, input, img')) {
          onCardClick(item);
        }
      }}
      className={`group bg-white dark:bg-[#11141c] rounded-lg p-3 border transition-colors text-left ${
        isGuest ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      } ${
        isSelected
          ? 'border-indigo-500 ring-1 ring-indigo-500/30'
          : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {!isGuest && onSelectItem && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectItem(item.id);
              }}
              className="text-slate-300 dark:text-slate-600 hover:text-indigo-500 transition-colors bg-transparent border-0 cursor-pointer p-0 shrink-0"
            >
              {isSelected ? <CheckSquare size={13} className="text-indigo-500" /> : <Square size={13} />}
            </button>
          )}
          <span
            className="w-2 h-2 rounded-xs shrink-0"
            style={{ backgroundColor: itemProject?.color || '#6366f1' }}
          />
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {itemProject?.name || 'Genel'}
          </span>
        </div>

        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0 ${priorityTone}`}>
          {priorityLabel}
        </span>
      </div>

      {/* Title & Optional Description */}
      <h4 className="text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {item.title}
      </h4>

      {item.desc && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {item.desc}
        </p>
      )}

      {item.tags && item.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {item.tags.slice(0, 3).map((t, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded"
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* Footer Row */}
      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/70">
        <div className="flex items-center gap-1.5 min-w-0">
          {itemAssignee?.avatar ? (
            <img
              src={itemAssignee.avatar}
              alt={itemAssignee.name}
              title={itemAssignee.name}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-800 shrink-0"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center text-[9px] font-semibold shrink-0">
              {itemAssignee?.name?.charAt(0) || '?'}
            </div>
          )}
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {itemAssignee?.name || 'Atanmamış'}
          </span>
        </div>

        {canEditOrDelete && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            {onEditClick && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditClick(item);
                }}
                className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border-0 bg-transparent cursor-pointer"
                title="Düzenle"
              >
                <Pencil size={12} />
              </button>
            )}
            {onDeleteItem && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteItem(item.id);
                }}
                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border-0 bg-transparent cursor-pointer"
                title="Sil"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { CheckSquare, Square, Calendar, Pencil, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { statuses as defaultStatuses } from '../../utils/workItemUtils';

export default function WorkItemTable({
  sortedItems = [],
  workItems = [],
  selectedItemIds = [],
  onSelectAll,
  onSelectItem,
  onStatusChange,
  onAssigneeChange,
  onEditClick,
  onDeleteItem,
  onRowClick,
  kanbanColumns = []
}) {
  const projects = useSelector((state) => state.projects.list);
  const people = useSelector((state) => state.people.list);
  const { currentUser, activeRole } = useSelector((state) => state.auth);

  const items = sortedItems.length > 0 ? sortedItems : workItems;
  const cols = kanbanColumns.length > 0 ? kanbanColumns : defaultStatuses;
  const isGuest = activeRole === 'Guest';

  return (
    <div className="w-full overflow-x-auto border-y border-slate-200/80 dark:border-slate-800/80">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200/80 dark:border-slate-800/80 text-[11px] font-medium text-slate-400 dark:text-slate-500 select-none">
            {!isGuest && (
              <th className="py-2.5 px-3 w-10 text-center font-medium">
                <button
                  type="button"
                  onClick={onSelectAll}
                  className="text-slate-400 hover:text-indigo-500 transition-colors bg-transparent border-0 cursor-pointer"
                >
                  {selectedItemIds.length === items.length && items.length > 0 ? (
                    <CheckSquare size={14} className="text-indigo-500" />
                  ) : (
                    <Square size={14} />
                  )}
                </button>
              </th>
            )}
            <th className="py-2.5 px-3 font-medium">Görev</th>
            <th className="py-2.5 px-3 font-medium">Proje</th>
            <th className="py-2.5 px-3 font-medium">Atanan</th>
            <th className="py-2.5 px-3 font-medium">Öncelik</th>
            <th className="py-2.5 px-3 font-medium">Durum</th>
            <th className="py-2.5 px-3 font-medium">Bitiş</th>
            {!isGuest && <th className="py-2.5 px-3 text-right font-medium">İşlem</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
          {items.length === 0 ? (
            <tr>
              <td colSpan={isGuest ? 7 : 8} className="py-12 text-center text-slate-400 dark:text-slate-500">
                Görüntülenecek iş öğesi bulunamadı.
              </td>
            </tr>
          ) : (
            items.map((item) => {
              const itemProject = projects.find((p) => p.id === item.projectId);
              const itemAssignee = people.find((p) => p.id === item.assigneeId);
              const isSelected = selectedItemIds.includes(item.id);
              const currentStatus = cols.find((s) => s.id === item.status);

              const canEditOrDelete = !isGuest && (
                activeRole === 'Admin' ||
                activeRole === 'Project Manager' ||
                (activeRole === 'Member' && (item.assigneeId === currentUser?.id || item.creatorId === currentUser?.id))
              );

              const priorityTone =
                item.priority === 'HIGH'
                  ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
                  : item.priority === 'MEDIUM'
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10'
                    : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800';

              return (
                <tr
                  key={item.id}
                  onClick={(e) => {
                    if (onRowClick && !e.target.closest('button, select, input, img')) {
                      onRowClick(item);
                    }
                  }}
                  className={`group hover:bg-slate-50/90 dark:hover:bg-white/[0.025] transition-colors cursor-pointer ${
                    isSelected ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.06]' : ''
                  }`}
                >
                  {!isGuest && (
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onSelectItem && onSelectItem(item.id)}
                        className="text-slate-400 hover:text-indigo-500 transition-colors bg-transparent border-0 cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare size={14} className="text-indigo-500" />
                        ) : (
                          <Square size={14} className="opacity-50 group-hover:opacity-100" />
                        )}
                      </button>
                    </td>
                  )}

                  <td className="py-2.5 px-3 max-w-sm">
                    <div className="font-medium text-[13px] text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </div>
                    {item.desc && (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                        {item.desc}
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {itemProject ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: itemProject.color || '#6366f1' }}
                        />
                        {itemProject.name}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {!isGuest && onAssigneeChange && (activeRole === 'Admin' || activeRole === 'Project Manager') ? (
                      <select
                        value={item.assigneeId || ''}
                        onChange={(e) => onAssigneeChange(item.id, e.target.value)}
                        className="text-xs bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-md px-1.5 py-1 outline-none text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <option value="" className="dark:bg-slate-900">Atanmamış</option>
                        {people
                          .filter((p) => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir')
                          .map((p) => (
                            <option key={p.id} value={p.id} className="dark:bg-slate-900">
                              {p.name}
                            </option>
                          ))}
                      </select>
                    ) : itemAssignee ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={itemAssignee.avatar}
                          alt={itemAssignee.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="text-slate-600 dark:text-slate-300">{itemAssignee.name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${priorityTone}`}>
                      {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {!isGuest && onStatusChange && (activeRole === 'Admin' || activeRole === 'Project Manager' || (activeRole === 'Member' && item.assigneeId === currentUser?.id)) ? (
                      <select
                        value={item.status}
                        onChange={(e) => onStatusChange(item.id, e.target.value)}
                        className="text-xs bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-md px-2 py-1 outline-none font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {cols.map((s) => (
                          <option key={s.id} value={s.id} className="dark:bg-slate-900">
                            {s.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-slate-600 dark:text-slate-300 font-medium">
                        {currentStatus?.name || item.status}
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={11} className="text-slate-400" />
                      {item.dueDate
                        ? new Date(item.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
                        : '-'}
                    </span>
                  </td>

                  {!isGuest && (
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {canEditOrDelete && onEditClick && (
                          <button
                            type="button"
                            onClick={() => onEditClick(item)}
                            className="p-1 text-slate-400 hover:text-indigo-500 bg-transparent border-0 cursor-pointer rounded"
                            title="Düzenle"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                        {canEditOrDelete && onDeleteItem && (
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 bg-transparent border-0 cursor-pointer rounded"
                            title="Sil"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

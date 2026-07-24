import React from 'react';
import { CheckSquare, Square, Tag, Calendar, Pencil, Trash2 } from 'lucide-react';
import { priorityColors, statuses } from '../../utils/workItemUtils';

export default function WorkItemTable({
  sortedItems = [],
  projects = [],
  people = [],
  selectedItemIds = [],
  activeRole,
  currentUser,
  onSelectAll,
  onSelectItem,
  onStatusChange,
  onAssigneeChange,
  onEditClick,
  onDeleteItem,
  onRowClick,
  kanbanColumns = []
}) {
  const isGuest = activeRole === 'Guest';

  return (
    <div className="premium-card !p-0 overflow-hidden shadow-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse border-none">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider uppercase select-none">
              {!isGuest && (
                <th className="py-3 px-4 w-12 text-center">
                  <button
                    type="button"
                    onClick={onSelectAll}
                    className="text-slate-400 hover:text-brand-teal transition-colors bg-transparent border-none cursor-pointer"
                  >
                    {selectedItemIds.length === sortedItems.length && sortedItems.length > 0 ? (
                      <CheckSquare size={15} className="text-brand-teal fill-brand-teal/10" />
                    ) : (
                      <Square size={15} />
                    )}
                  </button>
                </th>
              )}
              <th className="py-3 px-4">İş Öğesi Başlığı</th>
              <th className="py-3 px-4">Proje</th>
              <th className="py-3 px-4">Atanan</th>
              <th className="py-3 px-4">Öncelik</th>
              <th className="py-3 px-4">Durum</th>
              <th className="py-3 px-4">Bitiş Tarihi</th>
              {!isGuest && <th className="py-3 px-4 text-center">İşlemler</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {sortedItems.length === 0 ? (
              <tr>
                <td colSpan={isGuest ? 7 : 8} className="py-12 text-center text-slate-400 font-medium">
                  Görüntülenecek iş öğesi bulunamadı. Filtreleri temizlemeyi deneyin.
                </td>
              </tr>
            ) : (
              sortedItems.map((item) => {
                const itemProject = projects.find((p) => p.id === item.projectId);
                const itemAssignee = people.find((p) => p.id === item.assigneeId);
                const isSelected = selectedItemIds.includes(item.id);
                const currentStatus = kanbanColumns.find((s) => s.id === item.status) || statuses.find((s) => s.id === item.status);

                const canEditOrDelete = !isGuest && (activeRole === 'Admin' ||
                  activeRole === 'Project Manager' ||
                  (activeRole === 'Member' && (item.assigneeId === currentUser?.id || item.creatorId === currentUser?.id)));

                return (
                  <tr
                    key={item.id}
                    onClick={(e) => {
                      if (onRowClick && !e.target.closest('button, select, input, img')) {
                        onRowClick(item);
                      }
                    }}
                    className={`hover:bg-slate-50/40 transition-colors cursor-pointer ${isSelected ? 'bg-teal-50/10' : ''
                      }`}
                  >
                    
                    {!isGuest && (
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item.id)}
                          className="text-slate-400 hover:text-brand-teal transition-colors bg-transparent border-none cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare size={15} className="text-brand-teal fill-brand-teal/10" />
                          ) : (
                            <Square size={15} className="opacity-40 hover:opacity-100" />
                          )}
                        </button>
                      </td>
                    )}

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="flex flex-col">
                        <span className="font-bold text-brand-blue text-xs leading-normal">{item.title}</span>
                        <span className="text-[10px] text-slate-400 font-light truncate max-w-xs">{item.desc || 'Açıklama yok'}</span>
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {item.tags.map((t, idx) => (
                              <span key={idx} className="text-[8px] font-medium bg-slate-100 text-slate-500 border border-slate-200/50 px-1 py-0.2 rounded flex items-center gap-0.5">
                                <Tag size={6} /> {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {itemProject ? (
                        <span
                          className="text-[9px] font-bold px-2 py-0.5 rounded text-white shadow-sm inline-block"
                          style={{ backgroundColor: itemProject.color || '#0f4c5c' }}
                        >
                          {itemProject.name}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {(!isGuest && (activeRole === 'Admin' || activeRole === 'Project Manager')) ? (
                        <select
                          value={item.assigneeId || ''}
                          onChange={(e) => onAssigneeChange(item.id, e.target.value)}
                          className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 outline-none font-semibold text-slate-500 focus:bg-white"
                          title="Atanan Kişiyi Değiştir"
                        >
                          <option value="">Atanmamış</option>
                          {people.filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir').map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      ) : itemAssignee ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={itemAssignee.avatar}
                            alt={itemAssignee.name}
                            className="w-5 h-5 rounded-full object-cover shadow-sm border border-white"
                          />
                          <span className="text-slate-600 text-[11px] font-medium">{itemAssignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block ${priorityColors[item.priority] || priorityColors.MEDIUM}`}>
                        {item.priority === 'HIGH' ? 'Yüksek' : item.priority === 'MEDIUM' ? 'Orta' : 'Düşük'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {(!isGuest && (activeRole === 'Admin' || activeRole === 'Project Manager' || (activeRole === 'Member' && item.assigneeId === currentUser?.id))) ? (
                        <select
                          value={item.status}
                          onChange={(e) => onStatusChange(item.id, e.target.value)}
                          disabled={isGuest}
                          className={`text-xs px-2.5 py-1 rounded-xl border border-slate-200/80 outline-none font-bold cursor-pointer whitespace-nowrap ${isGuest ? 'opacity-70 cursor-not-allowed' : ''} ${currentStatus?.color ? currentStatus.color.replace('bg-', 'bg-').split(' ')[0] + '/20' : 'bg-slate-100'} ${currentStatus?.color ? currentStatus.color.replace('bg-', 'text-').split(' ')[0] : 'text-slate-700'}`}
                        >
                          {kanbanColumns.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-semibold text-slate-500">
                          {currentStatus?.name || item.status}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                        <Calendar size={11} />
                        <span>{item.dueDate ? new Date(item.dueDate).toLocaleDateString('tr-TR') : 'Girilmedi'}</span>
                      </div>
                    </td>

                    {!isGuest && (
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {canEditOrDelete && (
                            <button
                              type="button"
                              onClick={() => onEditClick(item)}
                              className="text-slate-400 hover:text-brand-teal transition-colors p-1 bg-transparent border-none cursor-pointer"
                              title="İş Öğesini Düzenle"
                            >
                              <Pencil size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            className="text-slate-400 hover:text-rose-500 transition-colors p-1 bg-transparent border-none cursor-pointer"
                            title="İş Öğesini Sil"
                          >
                            <Trash2 size={13} />
                          </button>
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
    </div>
  );
}

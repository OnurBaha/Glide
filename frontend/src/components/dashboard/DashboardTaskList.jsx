import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

export default function DashboardTaskList({ tasks = [] }) {
  const navigate = useNavigate();
  const displayedTasks = tasks.slice(0, 6);

  const getPriorityBadge = (priority) => {
    const p = (priority || '').toUpperCase();
    if (p === 'HIGH') {
      return <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">Yüksek</span>;
    }
    if (p === 'MEDIUM') {
      return <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">Orta</span>;
    }
    return <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Düşük</span>;
  };

  return (
    <section className="text-left">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Son Görevler</h3>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/is-ogeleri')}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer border-0 bg-transparent"
        >
          <span>Tümü</span>
          <ArrowRight size={12} />
        </button>
      </div>

      {displayedTasks.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
          Aktif görev bulunmuyor.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {displayedTasks.map((t, idx) => {
            const isDone = t.done || t.status === 'done';
            return (
              <div
                key={t.id || idx}
                onClick={() => navigate(t.id ? `/is-ogeleri?id=${t.id}` : '/is-ogeleri')}
                className="group flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {isDone ? (
                    <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                  ) : (
                    <Circle size={15} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors shrink-0" />
                  )}
                  <span
                    className={`text-[13px] truncate ${
                      isDone
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'font-medium text-slate-800 dark:text-slate-200 group-hover:text-slate-950 dark:group-hover:text-white'
                    }`}
                  >
                    {t.title}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {getPriorityBadge(t.priority)}
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums w-20 text-right hidden sm:inline">
                    {t.dueDate
                      ? new Date(t.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
                      : 'Tarihsiz'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

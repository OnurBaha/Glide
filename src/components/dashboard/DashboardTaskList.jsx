import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Circle } from 'lucide-react';

export default function DashboardTaskList({ tasks = [] }) {
  const navigate = useNavigate();

  const mockTasks = [
    { id: '1', title: 'Review design system docs', due: 'Bugün', priority: 'High', done: false },
    { id: '2', title: 'Sprint Planning: Beta', due: 'Yarın', priority: 'Medium', done: false },
    { id: '3', title: 'Onboarding Ahsen Dinler', due: 'Tamamlandı', priority: 'Normal', done: true }
  ];

  const displayedTasks = tasks.length > 0 ? tasks.slice(0, 4) : mockTasks;

  return (
    <div className="world-card h-full flex flex-col justify-between text-left">
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Görevlerim</h3>
          <button
            onClick={() => navigate('/is-ogeleri')}
            className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer border-none bg-transparent"
          >
            Tümünü Gör
          </button>
        </div>

        <div className="space-y-3">
          {displayedTasks.map((t, idx) => {
            const isDone = t.done || t.status === 'done';

            return (
              <div
                key={t.id || idx}
                onClick={() => navigate('/is-ogeleri')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                  isDone
                    ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/60 dark:border-slate-800 opacity-60'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-indigo-500/50'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                ) : (
                  <Circle size={20} className="text-purple-500 dark:text-purple-400 shrink-0" />
                )}

                <div className="min-w-0 flex-1">
                  <h4 className={`text-sm font-bold truncate ${isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                    {t.title}
                  </h4>
                  <div className="text-[11px] font-medium text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>{t.due || t.dueDate || 'Bugün'}</span>
                    <span>•</span>
                    <span className={t.priority === 'High' || t.priority === 'HIGH' ? 'text-purple-500 font-bold' : 'text-slate-500'}>
                      {t.priority || 'Normal'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

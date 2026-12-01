import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DashboardActiveCycle({ activeCycles = [], workItems = [] }) {
  const navigate = useNavigate();
  const currentCycle = activeCycles[0] || null;
  const cycleTasks = currentCycle ? workItems.filter((w) => w.cycleId === currentCycle.id) : [];

  const total = cycleTasks.length;
  const completed = cycleTasks.filter((item) => item.status === 'done').length;
  const inProgress = cycleTasks.filter((item) => item.status === 'in_progress').length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  let remainingDaysLabel = '-';
  if (currentCycle?.endDate) {
    const diff = Math.ceil((new Date(currentCycle.endDate) - new Date()) / (1000 * 60 * 60 * 24));
    remainingDaysLabel = diff > 0 ? `${diff} gün` : diff === 0 ? 'Son gün' : 'Süresi doldu';
  }

  return (
    <section className="text-left">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Aktif Sprint</h3>
        <button
          type="button"
          onClick={() => navigate('/donguler')}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer border-0 bg-transparent"
        >
          <span>Döngüler</span>
          <ArrowRight size={12} />
        </button>
      </div>

      {!currentCycle ? (
        <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
          Şu an aktif sprint bulunmuyor.
        </div>
      ) : (
        <div className="pt-4 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[13px] font-medium text-slate-900 dark:text-white">
                {currentCycle.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {completed} / {total} görev tamamlandı
              </p>
            </div>
            <span className="text-lg font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              %{percentage}
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/70">
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Kalan</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5 block">
                {remainingDaysLabel}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Devam Eden</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5 block">
                {inProgress} görev
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Kapsam</span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5 block">
                {total} görev
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

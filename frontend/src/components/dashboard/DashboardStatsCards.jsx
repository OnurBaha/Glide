import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function DashboardStatsCards({
  activeProjectsCount = 0,
  openWorkItemsCount = 0,
  overdueCount = 0,
  activeCycleCompletion = 0
}) {
  const navigate = useNavigate();

  const metrics = [
    {
      label: 'Aktif Projeler',
      value: activeProjectsCount,
      hint: 'Çalışma alanında',
      path: '/projeler',
      accent: 'text-slate-900 dark:text-white'
    },
    {
      label: 'Açık Görevler',
      value: openWorkItemsCount,
      hint: 'Devam & bekleyen',
      path: '/is-ogeleri?filter=pending',
      accent: 'text-slate-900 dark:text-white'
    },
    {
      label: 'Geciken / Kritik',
      value: overdueCount,
      hint: overdueCount > 0 ? 'Öncelikli inceleme' : 'Tümü zamanında',
      path: '/is-ogeleri?filter=overdue',
      accent: overdueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
    },
    {
      label: 'Sprint Tamamlanma',
      value: `%${activeCycleCompletion}`,
      hint: 'Aktif döngü',
      path: '/donguler',
      accent: 'text-indigo-600 dark:text-indigo-400'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200/80 dark:border-slate-800/80 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800/80">
      {metrics.map((item, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => navigate(item.path)}
          className="group text-left py-4 px-1 lg:px-5 first:lg:pl-0 last:lg:pr-0 hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors cursor-pointer bg-transparent border-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </span>
            <ArrowUpRight
              size={13}
              className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors"
            />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className={`text-2xl font-semibold tracking-tight tabular-nums ${item.accent}`}>
              {item.value}
            </span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
              {item.hint}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}

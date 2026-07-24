import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export default function DashboardStatsCards({
  activeProjectsCount = 3,
  openWorkItemsCount = 51,
  overdueCount = 4,
  activeCycleCompletion = 20
}) {
  const navigate = useNavigate();

  const metrics = [
    {
      label: 'PROJELER',
      value: activeProjectsCount,
      sub: 'Aktif',
      path: '/projeler',
      color: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      label: 'TOPLAM GÖREVLER',
      value: openWorkItemsCount,
      sub: 'Bekleyen',
      path: '/is-ogeleri',
      color: 'text-slate-900 dark:text-white'
    },
    {
      label: 'KRİTİK GÖREVLER',
      value: overdueCount,
      sub: 'Acil Müdahale',
      path: '/is-ogeleri?filter=overdue',
      color: overdueCount > 0 ? 'text-purple-600 dark:text-purple-400' : 'text-slate-700 dark:text-slate-300'
    },
    {
      label: 'BAŞARI ORANI',
      value: `%${activeCycleCompletion}`,
      sub: 'Sprint Verimi',
      trend: true,
      path: '/donguler',
      color: 'text-slate-900 dark:text-white'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8 text-left">
      {metrics.map((item, idx) => (
        <div
          key={idx}
          onClick={() => navigate(item.path)}
          className="cursor-pointer group flex flex-col justify-between p-2 rounded-2xl transition-all"
        >
          <span className="text-[10px] font-extrabold tracking-widest uppercase text-slate-400 dark:text-slate-500 mb-1">
            {item.label}
          </span>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-black tracking-tight ${item.color}`}>
              {item.value}
            </span>
            <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
              {item.sub}
            </span>
            {item.trend && (
              <span className="flex items-center text-xs font-black text-emerald-500 ml-1">
                <TrendingUp size={14} className="mr-0.5" /> +12%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

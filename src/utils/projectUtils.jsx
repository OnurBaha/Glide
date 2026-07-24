import React from 'react';

export const getStatusBadge = (status) => {
  switch (status) {
    case 'On Track':
      return (
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Yolunda
        </span>
      );
    case 'At Risk':
      return (
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          Risk Altında
        </span>
      );
    case 'Behind':
      return (
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          Gecikmede
        </span>
      );
    case 'Paused':
      return (
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
          Duraklatıldı
        </span>
      );
    default:
      return (
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5 w-fit">
          {status}
        </span>
      );
  }
};

export const calculateProgress = (projectId, workItems) => {
  const projectTasks = workItems.filter((t) => t.projectId === projectId);
  if (projectTasks.length === 0) return 0;
  const completedTasks = projectTasks.filter((t) => t.status === 'done');
  return Math.round((completedTasks.length / projectTasks.length) * 100);
};

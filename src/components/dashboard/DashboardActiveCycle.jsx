import React from 'react';
import { useNavigate } from 'react-router-dom';
import SprintProgressRing from './SprintProgressRing';

export default function DashboardActiveCycle({ activeCycles = [], workItems = [] }) {
  const navigate = useNavigate();
  const currentCycle = activeCycles[0] || { name: 'Sprint Alpha', id: 'c1' };

  const cycleTasks = workItems.filter(item => item.cycleId === currentCycle.id);
  const total = cycleTasks.length || 10;
  const completed = cycleTasks.filter(item => item.status === 'done').length || 7;
  const percentage = Math.round((completed / total) * 100) || 74;

  return (
    <div className="world-card h-full flex flex-col justify-between text-left">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Aktif Sprint</h3>
        <button
          onClick={() => navigate('/donguler')}
          className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer border-none bg-transparent"
        >
          Detaylar
        </button>
      </div>

      {/* SVG Donut Ring Component */}
      <div className="py-4 flex justify-center">
        <SprintProgressRing percentage={percentage} size={170} strokeWidth={14} label="Tamamlandı" />
      </div>

      {/* Sprint Info & Sub-metrics (Matches Screenshot 1 & 2) */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
          <span>{currentCycle.name}</span>
          <span>Gün 8 / 14</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${percentage}%` }}></div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Kalan Süre</span>
            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">4 Gün</div>
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Sprint Hızı</span>
            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">42 Puan</div>
          </div>
        </div>
      </div>
    </div>
  );
}

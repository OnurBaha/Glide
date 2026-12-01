import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DashboardRecentUpdates({ recentUpdates = [] }) {
  const navigate = useNavigate();
  const items = recentUpdates.slice(0, 5);

  return (
    <section className="text-left">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Son Aktiviteler</h3>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>
        <button
          type="button"
          onClick={() => navigate('/aktiviteler')}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer border-0 bg-transparent"
        >
          <span>Tümü</span>
          <ArrowRight size={12} />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
          Henüz yeni aktivite bulunmuyor.
        </div>
      ) : (
        <div className="pt-3 space-y-3">
          {items.map((item, idx) => {
            const timeLabel = item.time || item.timeLabel || 'Şimdi';
            const avatar = item.userAvatar || item.user?.avatar;
            const userName = item.userName || item.user?.name || 'Ekip Üyesi';

            return (
              <div key={item.id || idx} className="flex items-start gap-2.5">
                {avatar ? (
                  <img
                    src={avatar}
                    alt={userName}
                    className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5 ring-1 ring-slate-200 dark:ring-slate-800"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-[10px] font-semibold shrink-0 mt-0.5">
                    {userName.charAt(0)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                    {item.text || item.detail}
                  </p>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                    {timeLabel}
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

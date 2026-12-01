import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DashboardMemberWorkload({ memberWorkloads = [] }) {
  const navigate = useNavigate();

  const team = memberWorkloads.slice(0, 5).map((m) => ({
    id: m.id,
    name: m.name,
    role: m.role || 'Ekip Üyesi',
    activeCount: m.activeCount || 0,
    load: Math.min(Math.round(((m.activeCount || 0) / 5) * 100), 100),
    avatar: m.avatar
  }));

  return (
    <section className="text-left">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Ekip İş Yükü</h3>
        <button
          type="button"
          onClick={() => navigate('/ekip')}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer border-0 bg-transparent"
        >
          <span>Ekip</span>
          <ArrowRight size={12} />
        </button>
      </div>

      {team.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
          Ekip verisi bulunmuyor.
        </div>
      ) : (
        <div className="pt-3 space-y-3">
          {team.map((member) => (
            <div key={member.id} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {member.avatar ? (
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-800 shrink-0"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-[10px] font-semibold shrink-0">
                    {member.name?.[0] || '?'}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {member.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 w-32 shrink-0">
                <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      member.load >= 80 ? 'bg-amber-500' : 'bg-indigo-600 dark:bg-indigo-500'
                    }`}
                    style={{ width: `${member.load}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums w-8 text-right">
                  %{member.load}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

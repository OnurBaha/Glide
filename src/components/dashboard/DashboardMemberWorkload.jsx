import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DashboardMemberWorkload({ people = [], memberWorkloads = [] }) {
  const navigate = useNavigate();

  const mockTeam = [
    {
      id: '1',
      name: 'Marcus Thorne',
      role: 'Lead Architect',
      load: 90,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: '2',
      name: 'Elena Vance',
      role: 'UX Design',
      load: 45,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80'
    },
    {
      id: '3',
      name: 'Ahsen Dinler',
      role: 'Product Manager',
      load: 65,
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&q=80'
    }
  ];

  const team = memberWorkloads.length > 0
    ? memberWorkloads.slice(0, 3).map(m => ({
        id: m.id,
        name: m.name,
        role: m.role || 'Yazılım Uzmanı',
        load: Math.min((m.activeCount / 5) * 100, 100) || 60,
        avatar: m.avatar
      }))
    : mockTeam;

  return (
    <div className="world-card w-full text-left">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Ekip Kaynak Dağılımı</h3>
        <button
          onClick={() => navigate('/ekip')}
          className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer border-none bg-transparent flex items-center gap-1"
        >
          Ekibi Yönet <ArrowRight size={14} />
        </button>
      </div>

      <div className="space-y-5">
        {team.map((member) => (
          <div key={member.id} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-3.5 min-w-0 w-1/3">
              {member.avatar ? (
                <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-800 shadow-sm" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-extrabold text-sm">
                  {member.name[0]}
                </div>
              )}
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{member.name}</h4>
                <p className="text-xs text-slate-400 font-medium truncate mt-0.5">{member.role}</p>
              </div>
            </div>

            <div className="flex-1 flex items-center gap-4">
              <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-600 h-full rounded-full" style={{ width: `${member.load}%` }}></div>
              </div>
              <span className="text-xs font-black text-slate-700 dark:text-slate-300 w-10 text-right">%{member.load}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

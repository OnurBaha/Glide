import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function DashboardRecentUpdates({ recentUpdates = [] }) {
  const navigate = useNavigate();

  const mockFeed = [
    {
      id: 'mock-1',
      userName: 'Caner Dinçer',
      userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
      action: 'görevini tamamladı',
      text: 'Caner "Project Alpha" mimari tasarım dökümanını onayladı ve tamamladı.',
      time: '10 dakika önce',
      dot: 'bg-emerald-500',
      badge: 'Tamamlandı',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      id: 'mock-2',
      userName: 'Deniz Kaya',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      action: 'commit gönderdi',
      text: 'Deniz 12 commit gönderdi: main-ui-refactor & API entegrasyonu',
      time: '2 saat önce',
      dot: 'bg-indigo-500',
      badge: 'Commit',
      badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
    },
    {
      id: 'mock-3',
      userName: 'Ahsen Yılmaz',
      userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      action: 'spesifikasyon ekledi',
      text: 'Ahsen "Glide Core V2" için kritik test senaryolarını ekledi.',
      time: '4 saat önce',
      dot: 'bg-purple-500',
      badge: 'Kritik Test',
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
    }
  ];

  const items = recentUpdates.length > 0 ? recentUpdates.slice(0, 4) : mockFeed;

  return (
    <div className="world-card h-full flex flex-col justify-between text-left">
      <div>
        {/* Card Header with Pulsing Live Status Dot */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Aktivite Akışı</h3>
          </div>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
        </div>

        {/* Timeline List */}
        <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 dark:before:bg-slate-800">
          {items.map((item, idx) => {
            const timeLabel = item.time || item.timeLabel || 'Şimdi';
            const avatar = item.userAvatar || item.user?.avatar;
            const userName = item.userName || item.user?.name || 'Ekip Üyesi';

            return (
              <div key={item.id || idx} className="relative group">
                {/* Timeline Dot */}
                <div className={`absolute -left-[23px] top-1.5 w-3 h-3 rounded-full ring-4 ring-white dark:ring-slate-900 ${item.dot || 'bg-indigo-600'} transition-transform group-hover:scale-125`}></div>

                {/* Header line: Time & Badge */}
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {timeLabel}
                  </span>
                  {item.badge && (
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Content with User Avatar */}
                <div className="flex items-start gap-2.5">
                  {avatar ? (
                    <img src={avatar} alt={userName} className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5 ring-1 ring-slate-200 dark:ring-slate-700" />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                      {userName.charAt(0)}
                    </div>
                  )}

                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    {item.text || item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* TÜM AKTİVİTELERİ GÖSTER Navigation Button */}
      <button
        type="button"
        onClick={() => navigate('/aktiviteler')}
        className="w-full py-3 mt-5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all border border-indigo-100 dark:border-indigo-900/50 cursor-pointer flex items-center justify-center gap-2 group shadow-2xs hover:scale-[1.01] active:scale-95"
      >
        <span>TÜM AKTİVİTELERİ GÖSTER</span>
        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}

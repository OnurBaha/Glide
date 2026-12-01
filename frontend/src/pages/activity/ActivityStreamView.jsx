import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Clock, Search, CheckCircle2, Sparkles, MessageSquare, PlusCircle } from 'lucide-react';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { formatTimeAgo } from '../../utils/dashboardUtils';
import { apiFetch } from '../../services/api';

export default function ActivityStreamView() {
  const dispatch = useDispatch();

  const projects = useSelector((state) => state.projects?.list || []);
  const people = useSelector((state) => state.people?.list || []);

  const [rawActivities, setRawActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchPeople());

    setLoading(true);
    apiFetch('/activities')
      .then((data) => {
        if (Array.isArray(data)) setRawActivities(data);
      })
      .catch(() => setRawActivities([]))
      .finally(() => setLoading(false));
  }, [dispatch]);

  const activities = useMemo(() => {
    return rawActivities.map((a) => {
      const action = (a.action || '').toUpperCase();
      let icon = Clock;
      let iconColor = 'text-indigo-500 bg-indigo-500/10';
      if (action === 'CREATED') {
        icon = PlusCircle;
        iconColor = 'text-sky-500 bg-sky-500/10';
      } else if (action === 'COMMENTED') {
        icon = MessageSquare;
        iconColor = 'text-amber-500 bg-amber-500/10';
      } else if (action === 'STATUS_CHANGED') {
        icon = CheckCircle2;
        iconColor = 'text-emerald-500 bg-emerald-500/10';
      }

      return {
        id: a.id,
        title: a.targetTitle || a.details,
        details: a.details,
        user: { id: a.userId, name: a.userName || 'Ekip Üyesi', avatar: a.userAvatar || '' },
        project: a.projectId ? { id: a.projectId, name: a.projectName, color: a.projectColor } : null,
        timestamp: a.timestamp,
        icon,
        iconColor
      };
    });
  }, [rawActivities]);

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = act.title?.toLowerCase().includes(q);
        const detailMatch = act.details?.toLowerCase().includes(q);
        const userMatch = act.user.name?.toLowerCase().includes(q);
        if (!titleMatch && !detailMatch && !userMatch) return false;
      }
      if (projectFilter && act.project?.id !== projectFilter) return false;
      if (userFilter && act.user?.id !== userFilter) return false;
      return true;
    });
  }, [activities, searchQuery, projectFilter, userFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-left space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            Son Aktiviteler <Sparkles size={22} className="text-indigo-500" />
          </h1>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            PostgreSQL denetim kayıtlarından tüm canlı çalışma alanı hareketlerini kronolojik olarak izleyin.
          </p>
        </div>
      </div>

      <div className="world-card p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Aktivite veya kişi ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 rounded-xl outline-none focus:border-indigo-500 transition-all text-slate-700 dark:text-slate-200 font-semibold"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 outline-none font-bold"
          >
            <option value="">Tüm Projeler</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 outline-none font-bold"
          >
            <option value="">Tüm Kişiler</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="world-card p-6 sm:p-8">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold text-slate-400">Aktiviteler yükleniyor...</div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-16 text-center text-slate-400 font-semibold">
            <Clock size={40} className="mx-auto opacity-30 mb-2" />
            <p>Seçilen kriterlere eşleşen aktivite kaydı bulunamadı.</p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {filteredActivities.map((act) => {
              const Icon = act.icon;
              return (
                <div key={act.id} className="relative flex items-start gap-4 group">
                  <div className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md ${act.iconColor}`}>
                    <Icon size={12} />
                  </div>
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 hover:border-indigo-500/50 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {act.user?.avatar ? (
                          <img src={act.user.avatar} alt={act.user.name} className="w-5 h-5 rounded-full object-cover" />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-500 flex items-center justify-center text-[9px] font-black">
                            {act.user?.name?.charAt(0) || 'U'}
                          </div>
                        )}
                        <span className="font-extrabold text-xs text-slate-900 dark:text-white">{act.user?.name}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{act.details}</span>
                      </div>
                      <span className="text-[10px] font-black text-slate-400 px-2 py-0.5 bg-slate-200/60 dark:bg-slate-700 rounded-full">
                        {formatTimeAgo(act.timestamp)}
                      </span>
                    </div>
                    {act.project?.name && (
                      <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black text-white" style={{ backgroundColor: act.project.color || '#6366f1' }}>
                        {act.project.name}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

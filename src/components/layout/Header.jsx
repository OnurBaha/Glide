import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, changeRole } from '../../store/slices/authSlice';
import { fetchRequests } from '../../store/slices/requestsSlice';
import {
  Search,
  Bell,
  Plus,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Inbox,
  X,
  Building2,
  Check,
  FileText,
  CheckSquare,
  FolderKanban,
  Repeat,
  Layers,
  Sparkles,
  AlertCircle,
  Clock,
  ArrowRight,
  Filter,
  Sun,
  Moon,
  Menu,
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const CREATE_OPTIONS = [
  { label: 'İş Öğesi', icon: CheckSquare, path: '/is-ogeleri?create=true', desc: 'Yeni görev veya bug' },
  { label: 'Proje', icon: FolderKanban, path: '/projeler?create=true', desc: 'Yeni proje oluştur' },
  { label: 'Döngü', icon: Repeat, path: '/donguler?create=true', desc: 'Sprint / Döngü başlat' },
  { label: 'Modül', icon: Layers, path: '/moduller?create=true', desc: 'Epic veya modül' },
  { label: 'Wiki Sayfa', icon: FileText, path: '/dokumanlar', desc: 'Doküman veya sayfa' },
  { label: 'AI ile Üret', icon: Sparkles, path: '/yapay-zeka', desc: 'Yapay zeka ile oluştur' },
];

function IntakeDrawer({ open, onClose, requests = [] }) {
  const navigate = useNavigate();
  const priorityColor = { HIGH: 'text-rose-500 bg-rose-50 border border-rose-100', MEDIUM: 'text-amber-600 bg-amber-50 border border-amber-100', LOW: 'text-slate-500 bg-slate-100 border border-slate-200' };
  const priorityLabel = { HIGH: 'Yüksek', MEDIUM: 'Orta', LOW: 'Düşük' };

  const pendingRequests = requests.filter(i => i.status === 'pending');

  return (
    <>
      
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-[1px]"
          onClick={onClose}
        />
      )}
      
      <div
        className={`fixed top-0 right-0 h-full z-50 glass-panel shadow-2xl border-l border-white/30 flex flex-col
          transition-all duration-300 ease-in-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ width: '380px' }}
      >
        
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/20">
          <div>
            <h2 className="text-sm font-bold text-brand-teal">Gelen Kutusu</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Bekleyen talepler</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-500 bg-white/40 hover:bg-white/60 transition-colors border border-white/30">
              <Filter size={11} />
              Filtrele
            </button>
            <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white/40 hover:bg-white/70 flex items-center justify-center transition-colors border border-white/30">
              <X size={14} className="text-slate-500" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2 bg-brand-teal/5 border-b border-white/10">
          <span className="text-[11px] font-semibold text-brand-teal">
            {pendingRequests.length} bekleyen talep
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {requests.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 italic">
              Talep bulunmuyor.
            </div>
          ) : (
            requests.map(item => {
              const isPending = item.status === 'pending';
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    navigate(`/talepler?id=${item.id}`);
                    onClose();
                  }}
                  className={`flex items-start gap-3 px-5 py-3.5 hover:bg-white/40 cursor-pointer transition-colors border-b border-white/10
                    ${isPending ? 'bg-brand-teal/3 border-l-4 border-l-brand-teal pl-4' : ''}`}
                >
                  {isPending && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal flex-shrink-0 mt-1.5" />
                  )}
                  {!isPending && <span className="w-1.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] leading-snug truncate ${isPending ? 'font-semibold text-brand-blue' : 'font-medium text-slate-600'}`}>
                      {item.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-slate-400 truncate max-w-[150px]" title={item.requesterName || item.requesterEmail}>
                        {item.requesterName || item.requesterEmail}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[11px] text-slate-400 font-semibold">{item.date}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${priorityColor[item.priority] || priorityColor.MEDIUM}`}>
                    {priorityLabel[item.priority] || priorityLabel.MEDIUM}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 border-t border-white/20">
          <NavLink
            to="/talepler"
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-brand-teal text-white text-[12px] font-semibold hover:bg-brand-teal/90 transition-colors"
          >
            Tüm Talepleri Görüntüle
            <ArrowRight size={13} />
          </NavLink>
        </div>
      </div>
    </>
  );
}

function NotificationsPanel({ open, onClose, anchorRef, notifications = [], onNotificationClick, onMarkAllAsRead }) {
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) onClose();
    }
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full right-0 mt-2 w-80 glass-panel rounded-2xl border border-white/40 shadow-2xl z-50 overflow-hidden"
      style={{ animation: 'fadeSlideDown 0.18s ease' }}
    >
      <div className="px-4 py-3 border-b border-white/20 flex items-center justify-between">
        <span className="text-[13px] font-bold text-brand-teal">Bildirimler</span>
        <button 
          onClick={onMarkAllAsRead}
          className="text-[11px] text-brand-teal/70 hover:text-brand-teal font-medium border-none bg-transparent cursor-pointer"
        >
          Tümünü okundu say
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-[11px] font-light">
            Yeni bir bildirim bulunmamaktadır.
          </div>
        ) : (
          notifications.map(n => {
            const Icon = n.icon;
            return (
              <div
                key={n.id}
                onClick={() => {
                  onNotificationClick(n.id);
                  navigate(n.path, { state: n.state });
                  onClose();
                }}
                className={`flex items-start gap-3 px-4 py-3 hover:bg-white/40 cursor-pointer transition-colors border-b border-white/10
                  ${!n.read ? 'bg-brand-teal/4' : ''}`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${!n.read ? 'bg-brand-teal/15' : 'bg-slate-100'}`}>
                  <Icon size={13} className={!n.read ? 'text-brand-teal' : 'text-slate-400'} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[12px] leading-snug ${!n.read ? 'font-semibold text-brand-blue' : 'text-slate-600'}`}>{n.text}</p>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">{n.time}</span>
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-brand-teal flex-shrink-0 mt-1.5" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function CreateDropdown({ open, onClose, anchorRef }) {
  const navigate = useNavigate();
  const ref = useRef(null);
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target) && anchorRef?.current && !anchorRef.current.contains(e.target)) onClose();
    }
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 mt-2 w-56 glass-panel rounded-2xl border border-white/40 shadow-2xl z-50 overflow-hidden p-1.5"
      style={{ animation: 'fadeSlideDown 0.18s ease' }}
    >
      {CREATE_OPTIONS.map(opt => {
        const Icon = opt.icon;
        return (
          <button
            key={opt.label}
            onClick={() => { navigate(opt.path); onClose(); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-teal/8 transition-colors group text-left"
          >
            <div className="w-7 h-7 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <Icon size={14} className="text-brand-teal" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-brand-blue">{opt.label}</p>
              <p className="text-[10px] text-slate-400">{opt.desc}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default function Header({ onToggleSidebar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentUser = useSelector((state) => state.auth.currentUser);
  const activeRole = useSelector((state) => state.auth.activeRole);

  useEffect(() => {
    dispatch(fetchRequests());
  }, [dispatch]);

  const [intakeOpen, setIntakeOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [searchFocused, setSearchFocused] = useState(false);
  const [query, setQuery] = useState('');
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  const projects = useSelector((state) => state.projects?.list) || [];
  const workItems = useSelector((state) => state.workItems?.list) || [];
  const people = useSelector((state) => state.people?.list) || [];
  const docs = useSelector((state) => state.docs?.list) || [];
  const requests = useSelector((state) => state.requests?.list) || [];
  const modules = useSelector((state) => state.modules?.list) || [];
  const cycles = useSelector((state) => state.cycles?.list) || [];

  const visibleRequests = useMemo(() => {
    return requests.filter(req => {
      if (req.deleted || req.archived) return false;
      
      if (activeRole === 'Guest' && currentUser) {
        return req.requester === currentUser.id || req.requesterEmail === currentUser.email || req.createdBy === currentUser.id;
      }

      if (activeRole === 'Member' && currentUser) {
        const proj = projects.find(p => p.id === req.projectId);
        return proj && proj.members && proj.members.includes(currentUser.id);
      }

      if (activeRole === 'Project Manager' && currentUser) {
        const creator = people.find(p => p.id === req.createdBy);
        const isGuest = creator && creator.role === 'Guest';
        if (isGuest && !req.forwardedToPM) {
          return false;
        }
      }

      return true;
    });
  }, [requests, activeRole, currentUser, projects, people]);

  const lowerQuery = query.toLowerCase().trim();
  const filteredProjects = lowerQuery ? projects.filter((p) => p.name?.toLowerCase().includes(lowerQuery) || (p.key && p.key.toLowerCase().includes(lowerQuery))) : [];
  const filteredWorkItems = lowerQuery ? workItems.filter((w) => w.title?.toLowerCase().includes(lowerQuery) || (w.key && w.key.toLowerCase().includes(lowerQuery))) : [];
  const filteredPeople = lowerQuery ? people.filter((p) => p.name?.toLowerCase().includes(lowerQuery) || (p.email && p.email.toLowerCase().includes(lowerQuery))) : [];
  const filteredDocs = lowerQuery ? docs.filter((d) => d.title?.toLowerCase().includes(lowerQuery)) : [];
  const filteredRequests = lowerQuery ? requests.filter((r) => r.title?.toLowerCase().includes(lowerQuery)) : [];
  const filteredModules = lowerQuery ? modules.filter((m) => m.name?.toLowerCase().includes(lowerQuery)) : [];

  const hasSearchResults = filteredProjects.length > 0 || filteredWorkItems.length > 0 || filteredPeople.length > 0 || filteredDocs.length > 0 || filteredRequests.length > 0 || filteredModules.length > 0;

  const { theme, toggleTheme } = useTheme();

  const notiRef = useRef(null);
  const createRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    function handler(e) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    }
    if (searchFocused) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [searchFocused]);

  useEffect(() => {
    function handler(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    if (profileOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [profileOpen]);

  const getInitials = (name) =>
    (name || 'OD').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('read_notification_ids') || '[]');
    } catch (e) {
      return [];
    }
  });

  const myWorkItems = workItems.filter(t => t.assigneeId === currentUser?.id && t.status !== 'done');
  const overdueCount = workItems.filter(t => {
    if (t.status === 'done' || !t.dueDate) return false;
    return new Date(t.dueDate) < new Date();
  }).length;

  const dynamicNotifications = useMemo(() => {
    const list = [];
    
    myWorkItems.forEach((item) => {
      const nid = `task-${item.id}`;
      list.push({
        id: nid,
        text: `"${item.title}" görevi size atandı`,
        time: 'Canlı',
        read: readNotificationIds.includes(nid),
        icon: CheckSquare,
        path: `/is-ogeleri?id=${item.id}`,
        state: { projectId: item.projectId }
      });
    });

    if (overdueCount > 0) {
      const nid = 'overdue-warning';
      list.push({
        id: nid,
        text: `${overdueCount} görevin süresi dolmuş durumda`,
        time: 'Canlı',
        read: readNotificationIds.includes(nid),
        icon: Clock,
        path: '/is-ogeleri'
      });
    }

    cycles.filter(c => c.status === 'active').forEach((c) => {
      const nid = `cycle-${c.id}`;
      list.push({
        id: nid,
        text: `"${c.name}" döngüsü başladı`,
        time: 'Canlı',
        read: readNotificationIds.includes(nid),
        icon: Repeat,
        path: `/donguler?id=${c.id}`,
        state: { projectId: c.projectId }
      });
    });

    modules.filter(m => m.status === 'Completed').forEach((m) => {
      const nid = `mod-${m.id}`;
      list.push({
        id: nid,
        text: `"${m.name}" modülü tamamlandı (%100)`,
        time: 'Canlı',
        read: readNotificationIds.includes(nid),
        icon: Layers,
        path: `/moduller?id=${m.id}`,
        state: { projectId: m.projectId }
      });
    });

    docs.slice(0, 3).forEach((doc) => {
      const nid = `doc-${doc.id}`;
      list.push({
        id: nid,
        text: `"${doc.title}" belgesi güncellendi`,
        time: 'Canlı',
        read: readNotificationIds.includes(nid),
        icon: FileText,
        path: `/dokumanlar?id=${doc.id}`,
        state: { projectId: doc.projectId }
      });
    });

    return list;
  }, [myWorkItems, overdueCount, cycles, modules, docs, readNotificationIds]);

  const handleNotificationClick = (id) => {
    setReadNotificationIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      localStorage.setItem('read_notification_ids', JSON.stringify(next));
      return next;
    });
  };

  const handleMarkAllNotificationsAsRead = () => {
    const allIds = dynamicNotifications.map(n => n.id);
    setReadNotificationIds(allIds);
    localStorage.setItem('read_notification_ids', JSON.stringify(allIds));
  };

  const unreadCount = dynamicNotifications.filter(n => !n.read).length;
  const intakeCount = visibleRequests.filter(req => req.status === 'pending').length;

  const roleLabelMap = {
    Admin: 'Yönetici', 'Project Manager': 'Proje Yöneticisi',
    Member: 'Üye', Guest: 'Misafir',
  };

  const handleRoleChange = (e) => {
    dispatch(changeRole(e.target.value));
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/giris');
    setProfileOpen(false);
  };

  if (!currentUser) return null;

  return (
    <>
      <header className="h-[64px] w-full flex items-center justify-between px-4 sm:px-6 border-b border-white/10 select-none relative flex-shrink-0 bg-[#0d1527]/90 backdrop-blur-md text-white">

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 transition-all cursor-pointer text-slate-300"
            title="Menüyü Aç"
          >
            <Menu size={16} />
          </button>

          <div className="relative hidden md:block">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 shadow-sm hover:border-sky-500/30 transition-all">
              <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-white shadow-sm">
                <Building2 size={11} />
              </div>
              <span className="text-[12px] font-bold text-slate-200 tracking-wide">Marmara Tech Hub</span>
            </div>
          </div>

          <div className="relative group" ref={searchContainerRef}>
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-400 transition-colors" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Ara...  ⌘K"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              className="w-36 focus:w-44 sm:w-60 sm:focus:w-72 pl-9 pr-4 py-1.5 text-[12px] bg-white/5 focus:bg-slate-900/90 border border-white/10 focus:border-sky-500/40 rounded-xl outline-none text-slate-100 placeholder-slate-400 transition-all shadow-sm"
            />
            {searchFocused && lowerQuery && (
              <div className="absolute top-full left-0 mt-2 w-80 lg:w-96 glass-panel bg-slate-900/95 rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden"
                style={{ animation: 'fadeSlideDown 0.18s ease' }}>
                <div className="max-h-[400px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-600">
                  {!hasSearchResults ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
                        <Search size={18} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-semibold text-slate-200">Sonuç bulunamadı</p>
                      <p className="text-xs text-slate-400 mt-1">Lütfen farklı bir kelime deneyin.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 p-1">
                      {filteredProjects.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-1">Projeler</h3>
                          {filteredProjects.map((p) => (
                            <div key={p.id} onClick={() => { navigate('/projeler'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm" style={{ backgroundColor: p.color || '#0ea5e9' }}>
                                <FolderKanban size={13} className="text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{p.name}</p>
                                {p.key && <p className="text-[10px] text-slate-400 truncate">{p.key}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {filteredWorkItems.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-2">İş Öğeleri</h3>
                          {filteredWorkItems.map((w) => (
                            <div key={w.id} onClick={() => { navigate('/is-ogeleri'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0 border border-indigo-500/30 shadow-sm">
                                <CheckSquare size={13} className="text-indigo-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{w.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] text-slate-400">{w.key || w.id}</span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400 capitalize">{w.status}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {filteredPeople.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-2">Kişiler</h3>
                          {filteredPeople.map((user) => (
                            <div key={user.id} onClick={() => { navigate('/ekip'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              {user.avatar ? (
                                <img src={user.avatar} alt="" className="w-7 h-7 rounded-full object-cover shadow-sm" />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0 border border-slate-600 shadow-sm">
                                  <User size={13} className="text-slate-300" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{user.name}</p>
                                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {filteredDocs.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-2">Dokümanlar</h3>
                          {filteredDocs.map((d) => (
                            <div key={d.id} onClick={() => { navigate('/dokumanlar'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              <div className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center flex-shrink-0 border border-orange-500/30 shadow-sm">
                                <FileText size={13} className="text-orange-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{d.title}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {filteredRequests.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-2">Talepler</h3>
                          {filteredRequests.map((r) => (
                            <div key={r.id} onClick={() => { navigate('/talepler'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              <div className="w-7 h-7 rounded-lg bg-rose-500/20 flex items-center justify-center flex-shrink-0 border border-rose-500/30 shadow-sm">
                                <Inbox size={13} className="text-rose-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{r.title}</p>
                                <p className="text-[10px] text-slate-400 truncate">{r.requesterName || r.requester}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {filteredModules.length > 0 && (
                        <div>
                          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 mt-2">Modüller</h3>
                          {filteredModules.map((m) => (
                            <div key={m.id} onClick={() => { navigate('/moduller'); setSearchFocused(false); setQuery(''); }} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors">
                              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/30 shadow-sm">
                                <Layers size={13} className="text-emerald-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[12px] font-semibold text-slate-200 truncate">{m.name}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative" ref={createRef}>
            <button
              onClick={() => { setCreateOpen(o => !o); setNotiOpen(false); }}
              className="premium-btn text-xs py-1.5 px-3.5"
            >
              <Plus size={14} />
              Oluştur
            </button>
            <CreateDropdown open={createOpen} onClose={() => setCreateOpen(false)} anchorRef={createRef} />
          </div>

          <div className="w-px h-5 bg-white/10 mx-0.5" />

          <button
            onClick={() => setIntakeOpen(true)}
            className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 transition-all cursor-pointer text-slate-300"
            title="Gelen Kutusu"
          >
            <Inbox size={16} />
            {intakeCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-sky-500 text-white text-[9px] font-bold flex items-center justify-center leading-none ring-2 ring-[#0d1527]">
                {intakeCount}
              </span>
            )}
          </button>

          <div className="relative" ref={notiRef}>
            <button
              onClick={() => { setNotiOpen(o => !o); setCreateOpen(false); }}
              className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 transition-all cursor-pointer text-slate-300"
              title="Bildirimler"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center leading-none ring-2 ring-[#0d1527]">
                  {unreadCount}
                </span>
              )}
            </button>
            <NotificationsPanel 
              open={notiOpen} 
              onClose={() => setNotiOpen(false)} 
              anchorRef={notiRef} 
              notifications={dynamicNotifications} 
              onNotificationClick={handleNotificationClick}
              onMarkAllAsRead={handleMarkAllNotificationsAsRead}
            />
          </div>

          <div className="w-px h-5 bg-white/10 mx-0.5" />

          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 transition-all cursor-pointer text-slate-300"
            title="Temayı Değiştir"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div className="w-px h-5 bg-white/10 mx-0.5" />

          <div className="hidden lg:flex items-center gap-1.5 bg-sky-500/10 px-3 py-1 rounded-xl border border-sky-500/20">
            <span className="text-[9px] font-black text-sky-400 tracking-wider uppercase">ROL:</span>
            <span className="text-[11px] font-bold text-sky-300">
              {roleLabelMap[activeRole]}
            </span>
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setProfileOpen(o => !o); setNotiOpen(false); setCreateOpen(false); }}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/10 transition-all cursor-pointer border-none bg-transparent"
            >
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt={currentUser.name}
                  className="w-8 h-8 rounded-xl object-cover border border-sky-400/40 shadow-sm" />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/40 shadow-sm flex items-center justify-center text-[11px] font-bold text-sky-300">
                  {getInitials(currentUser.name)}
                </div>
              )}
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[11px] font-bold text-slate-200 leading-none">{currentUser.name?.split(' ')[0]}</span>
                <span className="text-[9px] text-slate-400 font-medium mt-0.5">{roleLabelMap[activeRole]}</span>
              </div>
              <ChevronDown size={12} className="text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 glass-panel bg-slate-900/95 rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden"
                style={{ animation: 'fadeSlideDown 0.18s ease' }}>
                <div className="px-4 py-3 border-b border-white/10 bg-white/5">
                  <p className="text-[12px] font-bold text-slate-200 truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{currentUser.email}</p>
                </div>
                <div className="p-1.5 flex flex-col gap-0.5">
                  <NavLink
                    to="/profil"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-all"
                  >
                    <User size={13} className="text-slate-400" /> Profilim
                  </NavLink>
                  <div className="border-t border-white/10 my-0.5" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-medium text-rose-400 hover:bg-rose-500/10 transition-all text-left border-none cursor-pointer"
                  >
                    <LogOut size={13} className="text-rose-400" /> Çıkış Yap
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <IntakeDrawer open={intakeOpen} onClose={() => setIntakeOpen(false)} requests={visibleRequests} />
    </>
  );
}

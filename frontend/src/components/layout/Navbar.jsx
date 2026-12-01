import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Repeat,
  Layers,
  FileText,
  Inbox,
  Sparkles,
  Zap,
  BarChart3,
  Users,
  Sun,
  Moon,
  LogOut,
  User,
  Plus,
  Settings,
  Clock,
  Menu,
  X,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ArrowRight,
  Command
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { logout } from '../../store/slices/authSlice';

const ROUTE_TITLES = {
  '/panel': 'Genel Bakış',
  '/benim-islerim': 'Benim İşlerim',
  '/aktiviteler': 'Aktiviteler',
  '/talepler': 'Müşteri Talepleri',
  '/projeler': 'Projeler',
  '/is-ogeleri': 'İş Öğeleri',
  '/donguler': 'Sprintler',
  '/moduller': 'Modüller',
  '/dokumanlar': 'Dokümanlar',
  '/raporlar': 'Raporlar',
  '/yapay-zeka': 'AI Asistanı',
  '/otomasyonlar': 'Otomasyonlar',
  '/ekip': 'Ekip & Roller',
  '/ayarlar': 'Ayarlar',
  '/profil': 'Profilim'
};

export default function Navbar({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const projects = useSelector((state) => state.projects?.list || []);
  const workItems = useSelector((state) => state.workItems?.list || []);
  const workspaceName = useSelector((state) => state.settings?.workspaceName) || 'Marmara Tech Hub';

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  const createRef = useRef(null);
  const cmdInputRef = useRef(null);

  const isAdminOrPm = activeRole === 'Admin' || activeRole === 'Project Manager';

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        setCmdQuery('');
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setCreateOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 30);
    }
  }, [cmdOpen]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (createRef.current && !createRef.current.contains(e.target)) {
        setCreateOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const navGroups = useMemo(() => {
    const groups = [
      {
        label: 'Genel',
        items: [
          { label: 'Genel Bakış', path: '/panel', icon: LayoutDashboard },
          { label: 'Benim İşlerim', path: '/benim-islerim', icon: CheckSquare },
          { label: 'Aktiviteler', path: '/aktiviteler', icon: Clock },
          { label: 'Talepler', path: '/talepler', icon: Inbox }
        ]
      },
      {
        label: 'Çalışma Alanı',
        items: [
          { label: 'Projeler', path: '/projeler', icon: FolderKanban },
          { label: 'İş Öğeleri', path: '/is-ogeleri', icon: CheckSquare },
          ...(activeRole !== 'Guest' ? [{ label: 'Sprintler', path: '/donguler', icon: Repeat }] : []),
          { label: 'Modüller', path: '/moduller', icon: Layers },
          { label: 'Dokümanlar', path: '/dokumanlar', icon: FileText },
          { label: 'Raporlar', path: '/raporlar', icon: BarChart3 }
        ]
      },
      {
        label: 'Akıllı Araçlar',
        items: [
          { label: 'AI Asistanı', path: '/yapay-zeka', icon: Sparkles },
          { label: 'Otomasyonlar', path: '/otomasyonlar', icon: Zap }
        ]
      },
      {
        label: 'Yönetim',
        items: [
          { label: 'Ekip & Roller', path: '/ekip', icon: Users },
          ...(isAdminOrPm ? [{ label: 'Ayarlar', path: '/ayarlar', icon: Settings }] : [])
        ]
      }
    ];
    return groups;
  }, [activeRole, isAdminOrPm]);

  const allNavItems = useMemo(() => navGroups.flatMap((g) => g.items), [navGroups]);

  const cmdResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const pages = allNavItems.filter((i) => !q || i.label.toLowerCase().includes(q));
    const matchedProjects = projects
      .filter((p) => !p.archived && (!q || p.name?.toLowerCase().includes(q) || p.key?.toLowerCase().includes(q)))
      .slice(0, 5);
    const matchedTasks = q
      ? workItems.filter((w) => w.title?.toLowerCase().includes(q)).slice(0, 6)
      : workItems.slice(0, 4);
    return { pages, matchedProjects, matchedTasks };
  }, [cmdQuery, allNavItems, projects, workItems]);

  const currentPageTitle = useMemo(() => {
    if (location.pathname.startsWith('/projeler/')) {
      const pid = location.pathname.split('/')[2];
      const found = projects.find((p) => p.id === pid);
      return found ? `Projeler / ${found.name}` : 'Proje Detayı';
    }
    return ROUTE_TITLES[location.pathname] || 'Glide';
  }, [location.pathname, projects]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/giris');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full select-none">
      {/* Top Brand & Collapse */}
      <div className="h-12 px-3 flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] shrink-0">
        <button
          type="button"
          onClick={() => navigate('/panel')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer border-none bg-transparent text-left px-1"
        >
          <div className="w-6 h-6 rounded-md bg-slate-900 dark:bg-[#5e6ad2] text-white flex items-center justify-center shrink-0">
            <Sparkles size={13} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
                Glide
              </div>
              <div className="text-[10px] text-slate-400 truncate leading-tight">
                {workspaceName}
              </div>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden lg:flex w-6 h-6 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.06] cursor-pointer border-none bg-transparent transition-colors"
          title={collapsed ? 'Menüyü Genişlet' : 'Menüyü Daralt'}
        >
          {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
        </button>
      </div>

      {/* Quick Command Search */}
      <div className="px-2.5 pt-2.5 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => { setCmdOpen(true); setCmdQuery(''); }}
          className={`w-full flex items-center ${collapsed ? 'justify-center px-0' : 'justify-between px-2.5'} py-1.5 rounded-lg bg-white dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/15 transition-colors cursor-pointer text-xs`}
          title="Hızlı Ara (Ctrl+K)"
        >
          <span className="flex items-center gap-2">
            <Search size={13} />
            {!collapsed && <span>Hızlı ara...</span>}
          </span>
          {!collapsed && (
            <kbd className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.07] text-slate-400">
              ⌘K
            </kbd>
          )}
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center ${collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'} py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-200/75 dark:bg-white/[0.09] text-slate-900 dark:text-white font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/45 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200'
                      }`
                    }
                  >
                    <Icon size={15} className="shrink-0 opacity-85" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        {/* Active Projects Quick Jump */}
        {!collapsed && projects.length > 0 && (
          <div className="pt-1 border-t border-slate-200/70 dark:border-white/[0.06]">
            <div className="px-2.5 mb-1 mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Projeler</span>
              <button
                type="button"
                onClick={() => navigate('/projeler?create=true')}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-none bg-transparent cursor-pointer p-0.5"
                title="Yeni Proje"
              >
                <Plus size={12} />
              </button>
            </div>
            <div className="space-y-0.5">
              {projects.filter((p) => !p.archived).slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/projeler/${p.id}`)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-left border-none cursor-pointer transition-colors ${
                    location.pathname === `/projeler/${p.id}`
                      ? 'bg-slate-200/75 dark:bg-white/[0.09] text-slate-900 dark:text-white'
                      : 'bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-200/45 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: p.color || '#5e6ad2' }}
                  />
                  <span className="truncate">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom User Footer */}
      <div className="p-2 border-t border-slate-200/80 dark:border-white/[0.07] shrink-0">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'} px-1.5 py-1.5 rounded-lg`}>
          <button
            type="button"
            onClick={() => navigate('/profil')}
            className="flex items-center gap-2.5 min-w-0 flex-1 border-none bg-transparent cursor-pointer text-left p-0 group"
            title="Profilim"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-white/10 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-800 dark:bg-[#5e6ad2] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
            )}
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-[#5e6ad2]">
                  {currentUser?.name || 'Kullanıcı'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">{activeRole}</div>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 border-none bg-transparent cursor-pointer transition-colors"
              title="Çıkış Yap"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-[#0b0d12] text-slate-900 dark:text-slate-100">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-[#f8f9fb] dark:bg-[#0f1218] border-r border-slate-200/80 dark:border-white/[0.07] transition-all duration-200 z-30 ${
          collapsed ? 'w-[60px]' : 'w-[240px]'
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] h-full bg-[#f8f9fb] dark:bg-[#0f1218] border-r border-slate-200 dark:border-white/10 z-10">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-1 rounded-md text-slate-400 hover:text-slate-700 border-none bg-transparent cursor-pointer"
            >
              <X size={16} />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Fluid Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Razor-Thin 48px Sticky Top Utility Bar */}
        <header className="h-12 sticky top-0 z-20 bg-white/90 dark:bg-[#0b0d12]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.07] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] border-none bg-transparent cursor-pointer"
              aria-label="Menüyü Aç"
            >
              <Menu size={18} />
            </button>
            <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200 truncate">
              {currentPageTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeRole !== 'Guest' && (
              <div className="relative" ref={createRef}>
                <button
                  type="button"
                  onClick={() => setCreateOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-[#5e6ad2] text-white hover:bg-slate-800 dark:hover:bg-[#6c77e0] transition-colors cursor-pointer border-none"
                >
                  <Plus size={13} />
                  <span>Yeni</span>
                  <ChevronDown size={11} className="opacity-75" />
                </button>

                {createOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 bg-white dark:bg-[#141822] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl p-1.5 z-50 text-left">
                    {[
                      { label: 'İş Öğesi Oluştur', path: '/is-ogeleri?create=true', icon: CheckSquare },
                      { label: 'Proje Oluştur', path: '/projeler?create=true', icon: FolderKanban },
                      { label: 'Sprint Oluştur', path: '/donguler?create=true', icon: Repeat },
                      { label: 'Modül Oluştur', path: '/moduller?create=true', icon: Layers }
                    ].map((act) => {
                      const ActIcon = act.icon;
                      return (
                        <button
                          key={act.path}
                          type="button"
                          onClick={() => { setCreateOpen(false); navigate(act.path); }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] border-none bg-transparent cursor-pointer text-left"
                        >
                          <ActIcon size={14} className="text-slate-400" />
                          <span>{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-lg border border-slate-200/90 dark:border-white/10 bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
              title="Tema Değiştir"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <button
              type="button"
              onClick={() => navigate('/profil')}
              className="w-8 h-8 rounded-lg border border-slate-200/90 dark:border-white/10 bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
              title="Profilim"
            >
              <User size={14} />
            </button>
          </div>
        </header>

        {/* Spacious, Breathable Main Workspace Canvas */}
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 py-6 pb-16">
          {children}
        </main>
      </div>

      {/* Global Ctrl+K Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[1000] bg-slate-950/50 backdrop-blur-[2px] flex items-start justify-center pt-[14vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#131722] border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.08]">
              <Command size={15} className="text-slate-400 shrink-0" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Sayfa, proje veya görev ara..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400"
              />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08] text-slate-400">ESC</kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-3">
              {cmdResults.pages.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Sayfalar</div>
                  {cmdResults.pages.slice(0, 6).map((p) => {
                    const PIcon = p.icon;
                    return (
                      <button
                        key={p.path}
                        type="button"
                        onClick={() => { setCmdOpen(false); navigate(p.path); }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] border-none bg-transparent cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <PIcon size={14} className="text-slate-400" /> {p.label}
                        </span>
                        <ArrowRight size={12} className="text-slate-400" />
                      </button>
                    );
                  })}
                </div>
              )}

              {cmdResults.matchedProjects.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Projeler</div>
                  {cmdResults.matchedProjects.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => { setCmdOpen(false); navigate(`/projeler/${pr.id}`); }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] border-none bg-transparent cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pr.color || '#5e6ad2' }} />
                        {pr.name}
                      </span>
                      <span className="text-[10px] text-slate-400">{pr.key}</span>
                    </button>
                  ))}
                </div>
              )}

              {cmdResults.matchedTasks.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">İş Öğeleri</div>
                  {cmdResults.matchedTasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => { setCmdOpen(false); navigate(`/is-ogeleri?id=${t.id}`); }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] border-none bg-transparent cursor-pointer"
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">{t.priority}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

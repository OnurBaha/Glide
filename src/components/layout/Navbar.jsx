import React, { useState, useRef, useEffect } from 'react';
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
  ChevronDown,
  LogOut,
  User,
  Plus,
  Compass,
  Search,
  ArrowLeft,
  Settings,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Briefcase,
  Star,
  Menu,
  X
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { logout } from '../../store/slices/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const projects = useSelector((state) => state.projects?.list || []);

  const [selectedProject, setSelectedProject] = useState({ name: 'Tüm Çalışma Alanı', id: 'all' });
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navbarRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setIsProjectDropdownOpen(false);
        setIsProfileDropdownOpen(false);
        setIsCreateDropdownOpen(false);
        setActiveMegaMenu(null);
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/giris');
  };

  // Mega Menu Definition (Matches actual page tabs & dedicated routes)
  const megaMenuData = {
    overview: {
      title: 'Genel Bakış',
      defaultPath: '/panel',
      icon: LayoutDashboard,
      links: [
        { label: 'Dashboard', path: '/panel', icon: LayoutDashboard },
        { label: 'Benim İşlerim', path: '/benim-islerim', icon: CheckSquare, badge: 'Özel' },
        { label: 'Son Aktiviteler', path: '/aktiviteler', icon: Clock, badge: 'Canlı' },
        { label: 'Müşteri Talepleri', path: '/talepler', icon: Inbox }
      ]
    },
    projects: {
      title: 'Projeler',
      defaultPath: '/projeler',
      icon: FolderKanban,
      links: [
        { label: 'Tüm Projeler', path: '/projeler', icon: FolderKanban },
        { label: 'Aktif Projeler', path: '/projeler?status=active', icon: Briefcase },
        { label: 'Favori Projeler', path: '/projeler?filter=starred', icon: Star },
        { label: 'Yeni Proje Oluştur', path: '/projeler?create=true', icon: Plus, isAction: true }
      ]
    },
    work: {
      title: 'İşler',
      defaultPath: '/is-ogeleri',
      icon: CheckSquare,
      links: [
        { label: 'Tüm İş Öğeleri', path: '/is-ogeleri', icon: CheckSquare },
        { label: 'Bana Atananlar', path: '/is-ogeleri?filter=mine', icon: User },
        { label: 'Geciken İşler', path: '/is-ogeleri?filter=overdue', icon: AlertTriangle },
        { label: 'Yüksek Öncelik', path: '/is-ogeleri?priority=HIGH', icon: Zap }
      ]
    },
    planning: {
      title: 'Planlama',
      defaultPath: '/donguler',
      icon: Compass,
      links: [
        { label: 'Sprintler (Döngüler)', path: '/donguler', icon: Repeat },
        { label: 'Modüller (Epics)', path: '/moduller', icon: Layers },
        { label: 'Dokümanlar (Wiki)', path: '/dokumanlar', icon: FileText }
      ]
    },
    analytics: {
      title: 'Analiz',
      defaultPath: '/raporlar',
      icon: BarChart3,
      links: [
        { label: 'Proje İlerlemesi', path: '/raporlar?tab=project-progress', icon: BarChart3 },
        { label: 'Ekip İş Yükü', path: '/raporlar?tab=workload', icon: Users },
        { label: 'Sprint Tamamlama', path: '/raporlar?tab=cycle-completion', icon: Repeat },
        { label: 'Geciken İşler', path: '/raporlar?tab=overdue-report', icon: AlertTriangle }
      ]
    },
    team: {
      title: 'Ekip',
      defaultPath: '/ekip',
      icon: Users,
      links: [
        { label: 'Ekip Üyeleri', path: '/ekip', icon: Users },
        { label: 'Roller & Yetkiler', path: '/ayarlar?tab=roles', icon: Settings },
        { label: 'Ekip İş Yükü', path: '/ekip?tab=workload', icon: Users }
      ]
    },
    ai: {
      title: 'AI',
      defaultPath: '/yapay-zeka',
      icon: Sparkles,
      links: [
        { label: 'AI Asistanı', path: '/yapay-zeka', icon: Sparkles, badge: 'AI' },
        { label: 'AI Çalışma Analizi', path: '/yapay-zeka?mode=analysis', icon: Zap },
        { label: 'Otomasyon Kuralları', path: '/otomasyonlar', icon: Zap }
      ]
    }
  };

  const handleCategoryClick = (key, defaultPath) => {
    navigate(defaultPath);
    setActiveMegaMenu(key);
  };

  const handleLinkClick = (path) => {
    setActiveMegaMenu(null);
    navigate(path);
  };

  return (
    <header className="glide-header" ref={navbarRef}>
      <div className="glide-navbar px-4 sm:px-6 py-2">
          
          <div className="flex items-center gap-3 shrink-0">
            <NavLink to="/panel" className="flex items-center gap-2.5 group text-decoration-none">
              <div className="glide-logo-box">
                <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                  <Sparkles size={17} className="text-sky-400 animate-pulse" />
                </div>
              </div>
              <span className="font-black text-base tracking-tight text-slate-900 dark:text-slate-100 hidden sm:inline">
                Glide <span className="text-[9px] px-1.5 py-0.2 bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded-full">v2.0</span>
              </span>
            </NavLink>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                className="glide-ws-selector"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                <span className="truncate max-w-[100px] sm:max-w-[130px]">{selectedProject.name}</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {isProjectDropdownOpen && (
                <div className="glide-dropdown">
                  <div className="text-[10px] font-extrabold text-slate-400 px-3 py-1 uppercase tracking-wider">Çalışma Alanları</div>
                  <button
                    type="button"
                    onClick={() => { setSelectedProject({ name: 'Tüm Çalışma Alanı', id: 'all' }); setIsProjectDropdownOpen(false); navigate('/panel'); }}
                    className="w-full text-left px-3 py-2 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 hover:bg-sky-500/10 hover:text-sky-400 transition-all flex items-center justify-between"
                  >
                    <span>🌐 Tüm Çalışma Alanı</span>
                    {selectedProject.id === 'all' && <CheckCircle2 size={14} className="text-sky-500" />}
                  </button>
                  <div className="text-[10px] font-extrabold text-slate-400 px-3 py-1 mt-2 uppercase tracking-wider border-t border-slate-100 dark:border-slate-800 pt-2">Projeler</div>
                  {projects.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => { setSelectedProject(p); setIsProjectDropdownOpen(false); navigate(`/projeler/${p.id}`); }}
                      className="glide-dropdown-item"
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color || '#0ea5e9' }}></span>
                      <span className="truncate flex-1">{p.name}</span>
                      {selectedProject.id === p.id && <CheckCircle2 size={14} className="text-indigo-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-0.5 shrink">
            {Object.keys(megaMenuData).map((key) => {
              const item = megaMenuData[key];
              const Icon = item.icon;
              const isOpen = activeMegaMenu === key;
              const isActiveRoute = location.pathname === item.defaultPath;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCategoryClick(key, item.defaultPath)}
                  onMouseEnter={() => setActiveMegaMenu(key)}
                  className={`glide-nav-btn ${
                    isOpen || isActiveRoute
                      ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  <span className="whitespace-nowrap">{item.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0 pr-1">
            {activeRole !== 'Guest' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateDropdownOpen(!isCreateDropdownOpen);
                    setIsProjectDropdownOpen(false);
                    setIsProfileDropdownOpen(false);
                  }}
                  className="glide-create-btn"
                >
                  <Plus size={14} />
                  <span>Oluştur</span>
                  <ChevronDown size={12} className="opacity-80" />
                </button>

                {isCreateDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-[120] text-left animate-in fade-in duration-150">
                    <div className="text-[10px] font-black text-slate-400 px-3 py-1 uppercase tracking-wider">Hızlı Oluştur</div>

                    <button
                      type="button"
                      onClick={() => { setIsCreateDropdownOpen(false); navigate('/projeler?create=true'); }}
                      className="w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all flex items-center gap-2.5 group cursor-pointer border-none bg-transparent"
                    >
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                        <FolderKanban size={14} />
                      </div>
                      <div>
                        <div className="font-extrabold">Proje Oluştur</div>
                        <div className="text-[9px] text-slate-400 font-medium">Yeni bir proje başlat</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setIsCreateDropdownOpen(false); navigate('/moduller?create=true'); }}
                      className="w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all flex items-center gap-2.5 group cursor-pointer border-none bg-transparent"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        <Layers size={14} />
                      </div>
                      <div>
                        <div className="font-extrabold">Modül / Epic Oluştur</div>
                        <div className="text-[9px] text-slate-400 font-medium">Yeni modül veya epic ekle</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setIsCreateDropdownOpen(false); navigate('/donguler?create=true'); }}
                      className="w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 hover:bg-sky-500/10 hover:text-sky-600 dark:hover:text-sky-400 transition-all flex items-center gap-2.5 group cursor-pointer border-none bg-transparent"
                    >
                      <div className="w-7 h-7 rounded-lg bg-sky-500/15 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
                        <Repeat size={14} />
                      </div>
                      <div>
                        <div className="font-extrabold">Sprint / Döngü Oluştur</div>
                        <div className="text-[9px] text-slate-400 font-medium">Yeni çalışma döngüsü başlat</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setIsCreateDropdownOpen(false); navigate('/is-ogeleri?create=true'); }}
                      className="w-full text-left px-3 py-2.5 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-purple-400 transition-all flex items-center gap-2.5 group cursor-pointer border-none bg-transparent"
                    >
                      <div className="w-7 h-7 rounded-lg bg-purple-500/15 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                        <CheckSquare size={14} />
                      </div>
                      <div>
                        <div className="font-extrabold">İş Öğesi Oluştur</div>
                        <div className="text-[9px] text-slate-400 font-medium">Yeni görev veya hata kaydı</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="glide-theme-btn"
              title="Tema Değiştir"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="glide-profile-btn"
              >
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-7 h-7 rounded-full object-cover border border-sky-400" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center text-xs font-black">
                    {currentUser?.name?.charAt(0) || 'U'}
                  </div>
                )}
                <span className="hidden sm:inline truncate max-w-[80px]">{currentUser?.name || 'Kullanıcı'}</span>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-[110] text-left">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{currentUser?.name}</div>
                    <div className="text-[10px] text-slate-400">{currentUser?.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setIsProfileDropdownOpen(false); navigate('/profil'); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-500/10 hover:text-sky-400 rounded-xl transition-all border-none bg-transparent cursor-pointer text-left"
                  >
                    <User size={14} /> Profilim
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer border-none text-left"
                  >
                    <LogOut size={14} /> Çıkış Yap
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-all cursor-pointer hover:scale-110"
              aria-label="Menüyü Aç"
            >
              {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>

          {/* DESKTOP MEGA MENU OVERLAY - MOVED INSIDE NAVBAR PILL TO MATCH WIDTH */}
          {activeMegaMenu && (
            <div
              className="absolute left-0 right-0 top-full mt-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-[105] text-left grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-6 animate-fadeIn"
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              {Object.keys(megaMenuData).map((key) => {
                const col = megaMenuData[key];
                const ColIcon = col.icon;
                const isCurrentCategory = activeMegaMenu === key;

                return (
                  <div key={key} className={`space-y-3 p-2 rounded-2xl transition-all ${isCurrentCategory ? 'bg-indigo-500/5 dark:bg-indigo-500/10 ring-1 ring-indigo-500/20' : ''}`}>
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <ColIcon size={16} className={isCurrentCategory ? "text-indigo-500" : "text-slate-400"} />
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider">{col.title}</span>
                    </div>

                    <div className="space-y-1">
                      {col.links.map((link, idx) => {
                        const LinkIcon = link.icon;

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleLinkClick(link.path)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border-none text-left ${
                              link.isAction
                                ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10'
                                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <LinkIcon size={14} className="text-slate-400" />
                              <span>{link.label}</span>
                            </div>
                            {link.badge && (
                              <span className="px-1.5 py-0.2 text-[8px] font-black bg-indigo-600 text-white rounded-full uppercase">
                                {link.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden absolute left-4 right-4 top-full mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-2xl z-[150] flex flex-col gap-2.5 animate-in slide-in-from-top-3 duration-200 text-left">
          <div className="text-[10px] font-black text-slate-400 px-1 uppercase tracking-wider">Menü</div>
          {Object.keys(megaMenuData).map((key) => {
            const item = megaMenuData[key];
            const Icon = item.icon;
            const isActive = location.pathname === item.defaultPath;

            return (
              <button
                key={key}
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); handleCategoryClick(key, item.defaultPath); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border-none bg-transparent text-left cursor-pointer ${
                  isActive ? 'bg-indigo-500/10 text-indigo-500' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={16} className="text-slate-400 shrink-0" />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}

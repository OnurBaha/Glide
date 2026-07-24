import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Repeat,
  Layers,
  BookOpen,
  Inbox,
  Sparkles,
  Zap,
  BarChart3,
  Users,
  ChevronDown,
  ChevronRight,
  Wind,
  ShieldCheck,
  ZapIcon
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose = () => {} }) {
  const activeRole = useSelector((state) => state.auth.activeRole);
  const location = useLocation();
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const topMenuItems = [
    { id: 'dashboard', label: 'KONTROL PANELİ', icon: LayoutDashboard, path: '/panel' }
  ];

  const projectSubItems = [
    { id: 'projects-list', label: 'TÜM PROJELER', icon: FolderKanban, path: '/projeler' },
    { id: 'workitems', label: 'İŞ ÖĞELERİ', icon: CheckSquare, path: '/is-ogeleri' },
    activeRole !== 'Guest' && { id: 'cycles', label: 'DÖNGÜLER / SPRINTLER', icon: Repeat, path: '/donguler' },
    { id: 'modules', label: 'MODÜLLER / EPIC\'LER', icon: Layers, path: '/moduller' }
  ].filter(Boolean);

  const bottomMenuItems = [
    { id: 'wiki', label: 'WIKI / DOKÜMANLAR', icon: BookOpen, path: '/dokumanlar' },
    { id: 'requests', label: 'TALEPLER / GİRİŞ', icon: Inbox, path: '/talepler' },
    { id: 'ai', label: 'AI YARDIMCISI', icon: Sparkles, path: '/yapay-zeka', highlight: true },
    (activeRole === 'Admin' || activeRole === 'Project Manager') && { id: 'automations', label: 'OTOMASYONLAR', icon: Zap, path: '/otomasyonlar' },
    (activeRole === 'Admin' || activeRole === 'Project Manager') && { id: 'reports', label: 'RAPORLAR', icon: BarChart3, path: '/raporlar' },
    (activeRole === 'Admin' || activeRole === 'Project Manager') && { id: 'people', label: 'KİŞİLER & ROLLER', icon: Users, path: '/ekip' }
  ].filter(Boolean);

  const subPaths = ['/projeler', '/is-ogeleri', '/donguler', '/moduller'];
  const isSubPathActive = subPaths.some(path => location.pathname === path);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`h-full flex flex-col justify-between select-none transition-all duration-300 font-sans border border-white/10 shadow-2xl rounded-2xl overflow-hidden
        lg:flex lg:relative lg:translate-x-0
        fixed inset-y-0 left-0 z-50 bg-[#0b1329] text-slate-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'w-[80px] p-3' : 'w-[260px] p-5'}
      `}>
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-sky-500/10 via-indigo-500/5 to-transparent pointer-events-none" />

        <div className="flex flex-col gap-6 relative z-10 overflow-y-auto no-scrollbar">
          {/* Logo & Brand */}
          <div className={`flex items-center justify-between pt-1 pb-4 border-b border-white/10 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20 shrink-0">
                <Wind size={20} className="animate-pulse" />
              </div>
              {!isCollapsed && (
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-white text-lg tracking-wide">Glide</span>
                    <span className="text-[9px] font-black tracking-widest uppercase bg-gradient-to-r from-sky-400 to-indigo-400 text-transparent bg-clip-text px-1.5 py-0.5 rounded border border-sky-400/20">
                      v2.0
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-slate-400">Proje Yönetim Platformu</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex flex-col gap-1.5">
            {topMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3 py-2.5 rounded-xl transition-all duration-200 text-left font-semibold text-xs tracking-wider group relative ${
                      isCollapsed ? 'justify-center px-0' : 'px-3.5'
                    } ${
                      isActive
                        ? 'bg-gradient-to-r from-sky-500/20 to-indigo-500/10 text-white border border-sky-500/30 shadow-md shadow-sky-500/5'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                  title={isCollapsed ? item.label : ''}
                >
                  {({ isActive }) => (
                    <>
                      <div className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-400 group-hover:text-sky-400 group-hover:bg-white/5'}`}>
                        <Icon size={16} />
                      </div>
                      {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}

            {/* Accordion Menu Group: PROJELER */}
            <div className="mt-2 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setProjectsExpanded(!projectsExpanded)}
                className={`w-full flex items-center justify-between py-2 rounded-xl transition-all text-left font-bold text-[11px] tracking-widest text-slate-400 hover:text-white uppercase ${
                  isCollapsed ? 'justify-center px-0' : 'px-3.5'
                } ${isSubPathActive ? 'text-sky-400 font-extrabold' : ''}`}
                title={isCollapsed ? 'PROJELER' : ''}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${isSubPathActive ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400'}`}>
                    <FolderKanban size={16} />
                  </div>
                  {!isCollapsed && <span>PROJELER</span>}
                </div>
                {!isCollapsed && (
                  <span className="text-slate-400 p-0.5">
                    {projectsExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                )}
              </button>

              {projectsExpanded && !isCollapsed && (
                <div className="flex flex-col gap-1 pl-4 ml-3 border-l border-white/10 my-1 animate-in fade-in duration-200">
                  {projectSubItems.map((subItem) => {
                    const SubIcon = subItem.icon;
                    return (
                      <NavLink
                        key={subItem.id}
                        to={subItem.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                            isActive
                              ? 'bg-sky-500/15 text-sky-300 font-semibold border-l-2 border-sky-400'
                              : 'text-slate-400 hover:text-white hover:bg-white/5'
                          }`
                        }
                      >
                        <SubIcon size={14} />
                        <span className="truncate">{subItem.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Menu Items */}
            <div className="mt-2 flex flex-col gap-1">
              {bottomMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 py-2.5 rounded-xl transition-all duration-200 text-left font-semibold text-xs tracking-wider group ${
                        isCollapsed ? 'justify-center px-0' : 'px-3.5'
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-sky-500/20 to-indigo-500/10 text-white border border-sky-500/30 shadow-md shadow-sky-500/5'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`
                    }
                    title={isCollapsed ? item.label : ''}
                  >
                    {({ isActive }) => (
                      <>
                        <div className={`p-1.5 rounded-lg transition-colors ${
                          item.highlight 
                            ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm shadow-purple-500/30' 
                            : isActive 
                            ? 'bg-sky-500 text-white shadow-sm' 
                            : 'text-slate-400 group-hover:text-sky-400 group-hover:bg-white/5'
                        }`}>
                          <Icon size={16} />
                        </div>
                        {!isCollapsed && (
                          <span className="flex-1 truncate flex items-center justify-between">
                            {item.label}
                            {item.highlight && (
                              <span className="text-[9px] font-black bg-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded-full border border-purple-400/30">
                                AI
                              </span>
                            )}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Footer Role & Collapse Toggle */}
        <div className="pt-4 border-t border-white/10 flex flex-col gap-3 relative z-10">
          {!isCollapsed && (
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-sky-400" />
                <span className="text-[11px] font-semibold text-slate-300">Rol: {activeRole}</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full hidden lg:flex items-center justify-center gap-2 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all text-xs font-semibold border-none cursor-pointer"
          >
            <ZapIcon size={14} className="text-amber-400" />
            {!isCollapsed && <span>Menüyü Daralt</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

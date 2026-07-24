import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';
import {
  Shield,
  Briefcase,
  Users,
  User,
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Zap,
  Layers,
  LayoutDashboard,
  Building2,
  Check
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { apiFetch } from '../../services/api';

export default function LoginView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [systemRoles, setSystemRoles] = useState([]);
  const [copiedRole, setCopiedRole] = useState(null);
  const { theme, toggleTheme } = useTheme();

  const authError = useSelector((state) => state.auth?.error);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (location.state?.registeredEmail) {
      setEmail(location.state.registeredEmail);
    }
  }, [location.state]);

  useEffect(() => {
    apiFetch('/users')
      .then((usersData) => {
        if (Array.isArray(usersData)) setUsers(usersData);
      })
      .catch((err) => console.error("Login verileri yüklenemedi:", err));
  }, []);

  const rolesData = useMemo(() => {
    const defaultAccounts = [
      {
        role: 'Admin',
        trName: 'Yönetici',
        icon: Shield,
        email: 'ahsen.dinler@marmara.tech.hub',
        password: 'admin',
        badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
        name: 'Ahsen Dinler',
        avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_koR4eSeLHzyjfUzBt-6CYTxsSIRo4vCG70rYp8WaG4pM-0VlpqqnqPI&s=10'
      },
      {
        role: 'Project Manager',
        trName: 'Proje Yöneticisi',
        icon: Briefcase,
        email: 'furkan.demir@marmara.tech.hub',
        password: 'projey',
        badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
        name: 'Furkan Demir',
        avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUGaIHlkqyzvpXcB2mC4dwyKGdAeyc_kIpoUzHXrGp9Q&s=10'
      },
      {
        role: 'Member',
        trName: 'Ekip Üyesi',
        icon: Users,
        email: 'ayse.yilmaz@marmara.tech.hub',
        password: 'user',
        badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
        name: 'Ayşe Yılmaz',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'
      },
      {
        role: 'Guest',
        trName: 'Misafir',
        icon: User,
        email: 'guest@marmara.tech.hub',
        password: 'guest',
        badgeColor: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30',
        name: 'Misafir Kullanıcı',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
      }
    ];

    if (systemRoles.length === 0) return defaultAccounts;

    return defaultAccounts.map(def => {
      const matchedRole = systemRoles.find(r => r.role === def.role);
      if (!matchedRole) return def;
      const dbUser = users.find(u => u.id === matchedRole.userId);
      return {
        ...def,
        name: dbUser ? dbUser.name : def.name,
        email: dbUser ? dbUser.email : def.email,
        password: dbUser ? dbUser.password : def.password,
        avatar: dbUser?.avatar ? dbUser.avatar : def.avatar
      };
    });
  }, [systemRoles, users]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/panel', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleQuickLogin = (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
    setCopiedRole(acc.role);
    setTimeout(() => setCopiedRole(null), 1500);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Lütfen e-posta ve şifrenizi girin.');
      return;
    }
    dispatch(login({ email, password }));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-to-tr from-slate-100 via-sky-50 to-indigo-100 dark:from-[#0b0f19] dark:via-slate-900 dark:to-[#0f172a] text-slate-800 dark:text-slate-100 relative overflow-hidden select-none transition-colors duration-300">
      
      {/* Background Animated Gradient Blobs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-sky-400/20 dark:bg-sky-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-400/20 dark:bg-purple-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse delay-1000" />

      {/* Theme Toggle Button Top Right */}
      <div className="absolute top-5 right-5 z-50">
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-2xl bg-white/80 hover:bg-white dark:bg-slate-800/80 dark:hover:bg-slate-700/80 flex items-center justify-center border border-slate-200 dark:border-slate-700 transition-all shadow-md text-slate-700 dark:text-slate-200 hover:scale-105 cursor-pointer backdrop-blur-md"
          title="Temayı Değiştir"
        >
          {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-600" />}
        </button>
      </div>

      {/* Main Container Wrapper with Animated Moving Colorful Glow Aura */}
      <div className="relative w-full max-w-5xl z-10 my-auto">
        
        {/* MOVING COLORFUL GLOING AURA BACKDROP */}
        <div className="absolute -inset-3 sm:-inset-4 rounded-[2.5rem] bg-gradient-to-r from-sky-400 via-indigo-500 via-purple-500 via-pink-500 to-amber-400 opacity-40 dark:opacity-60 blur-2xl animate-aura pointer-events-none" />

        {/* Dual-Column Main Card */}
        <div className="w-full bg-white/85 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-white/60 dark:border-slate-800/80 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10 transition-colors duration-300">
        
        {/* Left Side: Branding & Features Showcase (Hidden on Mobile) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-indigo-50/80 via-sky-50/60 to-slate-100 dark:from-indigo-950/60 dark:via-slate-900/80 dark:to-slate-950/90 border-r border-slate-200/80 dark:border-slate-800/60 relative overflow-hidden transition-colors duration-300">
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-400 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/30">
              <Sparkles size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Glide</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-xs">
                  v2.0 PRO
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Proje Yönetim Sistemi</p>
            </div>
          </div>

          {/* Center Showcase Items */}
          <div className="my-8 space-y-6">
            <div>
              <h2 className="text-2xl font-black leading-tight text-slate-900 dark:bg-gradient-to-r dark:from-white dark:via-slate-200 dark:to-slate-400 dark:bg-clip-text dark:text-transparent">
                Ekibinizin Hızına Hız Katın.
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed font-medium">
                Modern sprint takibi, modüler mimari, AI asistanı ve gerçek zamanlı iş öğeleri ile projelerinizi yönetin.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 backdrop-blur-md shadow-xs">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                  <LayoutDashboard size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200">Gelişmiş Kanban & Sprintler</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">10 öğelik sayfalama ve pürüzsüz sürükle-bırak</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 backdrop-blur-md shadow-xs">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Layers size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200">Modül & Epic Takibi</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Görsel zaman çizelgesi ve ilerleme haritaları</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/70 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 backdrop-blur-md shadow-xs">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Zap size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200">AI Destekli Akıllı Asistan</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Otomatik görev üretimi ve sprint özetleri</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footer Quote */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Sistem Çevrimiçi</span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">Marmara Tech Hub © 2026</span>
          </div>
        </div>

        {/* Right Side: Login Form & Quick Demo Accounts */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white/50 dark:bg-slate-900/60 backdrop-blur-xl">
          
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-white shadow-md">
                <Sparkles size={18} />
              </div>
              <span className="text-xl font-black text-slate-900 dark:text-white">Glide</span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              v2.0 PRO
            </span>
          </div>

          <div className="mb-6 text-left">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Hesabınıza Giriş Yapın
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Devam etmek için e-posta ve şifrenizi girin veya aşağıdaki demo hesaplardan birini seçin.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4 text-left">
            {(error || authError) && (
              <div className="p-3 text-xs bg-rose-500/15 border border-rose-500/30 rounded-2xl text-rose-700 dark:text-rose-300 font-bold text-center animate-in fade-in">
                ⚠️ {error || authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                E-Posta Adresi
              </label>
              <div className="relative group">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="ornek@marmara.tech.hub"
                  className="w-full pl-11 pr-4 py-3 text-xs bg-white dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500/60 rounded-2xl outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all shadow-xs focus:ring-2 focus:ring-sky-500/20 font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Şifre
                </label>
              </div>
              <div className="relative group">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 text-xs bg-white dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500/60 rounded-2xl outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all shadow-xs focus:ring-2 focus:ring-sky-500/20 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-500 transition-colors cursor-pointer border-none bg-transparent"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:via-indigo-400 hover:to-purple-500 text-white text-xs font-black tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-lg shadow-sky-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer border-none mt-2"
            >
              <span>Giriş Yap</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Quick Demo Accounts Selector */}
          <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 size={13} className="text-sky-500" />
                Hızlı Demo Girişi (Tek Tıkla Doldur)
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Tıkla ve Doldur</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {rolesData.map((acc) => {
                const isSelected = copiedRole === acc.role;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleQuickLogin(acc)}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer group bg-white/80 dark:bg-slate-950/50 hover:bg-white dark:hover:bg-slate-800/80 shadow-2xs ${
                      isSelected ? 'border-sky-500 bg-sky-500/10' : 'border-slate-200/80 dark:border-slate-800/80 hover:border-sky-400/40'
                    }`}
                  >
                    <img
                      src={acc.avatar}
                      alt={acc.name}
                      className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-sky-600 dark:group-hover:text-white">
                          {acc.name}
                        </span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border shrink-0 ${acc.badgeColor}`}>
                          {acc.trName}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-medium">
                        {acc.email}
                      </p>
                    </div>
                    {isSelected ? (
                      <Check size={14} className="text-sky-500 shrink-0" />
                    ) : (
                      <ArrowRight size={12} className="text-slate-400 group-hover:text-sky-500 shrink-0 transition-colors" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  </div>
);
}

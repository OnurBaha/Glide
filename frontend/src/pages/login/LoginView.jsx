import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';
import {
  Lock,
  Mail,
  ArrowRight,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Check,
  Command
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
    apiFetch('/auth/demo-accounts')
      .then((usersData) => {
        if (Array.isArray(usersData)) setUsers(usersData);
      })
      .catch((err) => console.error('Demo hesapları yüklenemedi:', err));
  }, []);

  const rolesData = useMemo(() => {
    return users.slice(0, 4).map((user) => {
      const roleKey = (user.role || '').toLowerCase();
      let trName = 'Üye';
      let dotColor = 'bg-emerald-500';

      if (roleKey === 'admin') {
        trName = 'Yönetici';
        dotColor = 'bg-indigo-500';
      } else if (roleKey === 'manager' || roleKey === 'project manager') {
        trName = 'Proje Yöneticisi';
        dotColor = 'bg-amber-500';
      } else if (roleKey === 'guest') {
        trName = 'Misafir';
        dotColor = 'bg-slate-400';
      }

      return {
        role: user.email,
        trName,
        dotColor,
        email: user.email,
        password: 'password123',
        name: user.name,
        avatar: user.avatar
      };
    });
  }, [users]);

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
    <div className="min-h-screen w-full bg-white dark:bg-[#0b0d12] text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors">
      {/* Top Minimal Header */}
      <header className="w-full max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-semibold text-xs">
            G
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            Glide
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            Workspace
          </span>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors cursor-pointer bg-transparent"
          title="Temayı Değiştir"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </header>

      {/* Main Centered Auth Content */}
      <main className="w-full max-w-4xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Minimal Editorial Pitch */}
        <div className="hidden lg:block lg:col-span-5 text-left space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Proje & Sprint Yönetimi
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
              Ekibiniz için sade ve hızlı çalışma alanı.
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Karmaşık kart yığınları olmadan sprintlerinizi, iş öğelerinizi, dokümanlarınızı ve AI destekli analizlerinizi tek ekranda yönetin.
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Sürükle-bırak Kanban panosu ve yoğun liste görünümü</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Gerçek zamanlı sprint, modül ve ekip iş yükü takibi</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span className="inline-flex items-center gap-1">
                <Command size={12} className="text-slate-400" /> Ctrl+K ile her yere anında erişim
              </span>
            </div>
          </div>
        </div>

        {/* Right Clean Form */}
        <div className="lg:col-span-7 w-full max-w-md mx-auto lg:mx-0 lg:ml-auto text-left">
          <div className="mb-6">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Hesabınıza giriş yapın
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Bilgilerinizi girin veya aşağıdan hızlı demo rolü seçin.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {(error || authError) && (
              <div className="px-3.5 py-2.5 text-xs bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg text-rose-700 dark:text-rose-300 font-medium">
                {error || authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                E-posta
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="ad@marmara.tech.hub"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 focus:border-indigo-500 dark:focus:border-indigo-500 rounded-lg outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                Şifre
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-xs bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 focus:border-indigo-500 dark:focus:border-indigo-500 rounded-lg outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer border-0 bg-transparent"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer border-0"
            >
              <span>Giriş Yap</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {rolesData.length > 0 && (
            <div className="mt-7 pt-5 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Demo Hesaplar (Tıkla & Doldur)
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200/80 dark:border-slate-800 rounded-lg overflow-hidden">
                {rolesData.map((acc) => {
                  const isSelected = copiedRole === acc.role;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleQuickLogin(acc)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer border-0 ${
                        isSelected
                          ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                          : 'bg-white dark:bg-[#0f1219] hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={acc.avatar}
                          alt={acc.name}
                          className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {acc.name}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                            {acc.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className={`w-1.5 h-1.5 rounded-full ${acc.dotColor}`} />
                          {acc.trName}
                        </span>
                        {isSelected ? (
                          <Check size={13} className="text-indigo-500" />
                        ) : (
                          <ArrowRight size={12} className="text-slate-300 dark:text-slate-600" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-600">
        <span>Glide v2.0</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Sistem aktif
        </span>
      </footer>
    </div>
  );
}

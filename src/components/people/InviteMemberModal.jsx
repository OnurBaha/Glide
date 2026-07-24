import React from 'react';
import { X, UserPlus, Sparkles, Lock, Mail, User, Shield } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export default function InviteMemberModal({
  isOpen,
  onClose,
  onSubmit,
  inviteForm,
  setInviteForm,
  rolesList = [],
  projects = [],
  activeRole
}) {
  useBodyScrollLock(isOpen);

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[300] p-4 sm:p-6 overflow-y-auto no-scrollbar animate-in fade-in duration-200"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl relative max-h-[85vh] overflow-y-auto no-scrollbar my-auto text-left space-y-5 animate-in zoom-in-95 duration-200"
      >
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 shrink-0">
              <UserPlus size={20} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <span>Yeni Kullanıcı Oluştur</span>
                <Sparkles size={14} className="text-amber-500" />
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Çalışma alanına yeni üye davet edin.
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-xl cursor-pointer border-none bg-transparent transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-4">
          
          {/* Ad Soyad */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <User size={13} className="text-indigo-500" /> Ad Soyad *
            </label>
            <input
              type="text"
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm({...inviteForm, name: e.target.value})}
              placeholder="Ahmet Yılmaz"
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-indigo-500 font-semibold text-slate-900 dark:text-white transition-all"
            />
          </div>

          {/* E-Posta Adresi */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Mail size={13} className="text-indigo-500" /> E-posta Adresi *
            </label>
            <input
              type="email"
              required
              value={inviteForm.email}
              onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
              placeholder="ahmet@glide.so"
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-indigo-500 font-semibold text-slate-900 dark:text-white transition-all"
            />
          </div>

          {/* Şifre */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Lock size={13} className="text-indigo-500" /> Giriş Şifresi *
            </label>
            <input
              type="password"
              required
              value={inviteForm.password || ''}
              onChange={(e) => setInviteForm({...inviteForm, password: e.target.value})}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-indigo-500 font-semibold text-slate-900 dark:text-white transition-all"
            />
          </div>

          {/* Rol Tanımı */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Shield size={13} className="text-indigo-500" /> Rol Tanımı *
            </label>
            <select
              value={inviteForm.role}
              onChange={(e) => setInviteForm({...inviteForm, role: e.target.value})}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:border-indigo-500 font-semibold text-slate-900 dark:text-white transition-all cursor-pointer"
            >
              {rolesList.filter(r => {
                if (activeRole === 'Admin') return true;
                return r.name !== 'Admin';
              }).map((role) => (
                <option key={role.name} value={role.name} className="text-slate-900 bg-white dark:bg-slate-900 dark:text-white">{role.label}</option>
              ))}
            </select>
          </div>

          {/* İlk Proje Erişimleri */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300 block">İlk Proje Erişimleri</label>
            <div className="flex flex-col gap-2 max-h-[130px] overflow-y-auto no-scrollbar border border-slate-200 dark:border-slate-700 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              {projects.map((project) => (
                <label key={project.id} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 select-none">
                  <input
                    type="checkbox"
                    checked={inviteForm.selectedProjects.includes(project.id)}
                    onChange={(e) => {
                      const current = [...inviteForm.selectedProjects];
                      if (e.target.checked) {
                        current.push(project.id);
                      } else {
                        const idx = current.indexOf(project.id);
                        if (idx !== -1) current.splice(idx, 1);
                      }
                      setInviteForm({...inviteForm, selectedProjects: current});
                    }}
                    className="rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                  />
                  <span className="font-bold">{project.name}</span>
                  <span className="text-[10px] font-semibold text-slate-400">({project.org})</span>
                </label>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-colors cursor-pointer border-none"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer border-none shadow-md"
            >
              Kaydet ve Oluştur
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

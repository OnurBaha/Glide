import React from 'react';
import { User, Save } from 'lucide-react';

export default function ProfileEditForm({
  name,
  setName,
  email,
  setEmail,
  avatar,
  setAvatar,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  error,
  isSuccess,
  onUpdate
}) {
  return (
    <div className="premium-card">
      <h3 className="text-sm font-bold text-brand-blue tracking-wider uppercase mb-5 flex items-center gap-2">
        <User size={16} className="text-brand-teal" />
        Profil Düzenle
      </h3>

      <form onSubmit={onUpdate} className="flex flex-col gap-4">
        {isSuccess && (
          <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-700 font-bold">
            Profil başarıyla güncellendi.
          </div>
        )}

        {error && (
          <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 font-bold">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Ad Soyad</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white/70 focus:bg-white border border-white/80 rounded-xl outline-none text-brand-blue font-medium shadow-sm transition-all focus:ring-2 focus:ring-brand-teal/10"
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">E-Posta</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white/70 focus:bg-white border border-white/80 rounded-xl outline-none text-brand-blue font-medium shadow-sm transition-all focus:ring-2 focus:ring-brand-teal/10"
            required
            pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
            title="Geçerli bir e-posta adresi giriniz (örnek: isim@domain.com)"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Avatar URL</label>
          <input
            type="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white/70 focus:bg-white border border-white/80 rounded-xl outline-none text-brand-blue font-medium shadow-sm transition-all focus:ring-2 focus:ring-brand-teal/10"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Yeni Şifre</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Değiştirmek istemiyorsanız boş bırakın"
            className="w-full px-3 py-2 text-sm bg-white/70 focus:bg-white border border-white/80 rounded-xl outline-none text-brand-blue font-medium shadow-sm transition-all focus:ring-2 focus:ring-brand-teal/10"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Yeni Şifre Tekrarı</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Değiştirmek istemiyorsanız boş bırakın"
            className="w-full px-3 py-2 text-sm bg-white/70 focus:bg-white border border-white/80 rounded-xl outline-none text-brand-blue font-medium shadow-sm transition-all focus:ring-2 focus:ring-brand-teal/10"
          />
        </div>

        <button
          type="submit"
          className="premium-btn w-full mt-2 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 hover:scale-[1.01] active:scale-100 transition-all border-none bg-brand-teal text-white shadow-sm cursor-pointer"
        >
          <Save size={14} />
          Değişiklikleri Kaydet
        </button>
      </form>
    </div>
  );
}

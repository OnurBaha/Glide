import React from 'react';
import { Mail, LogOut } from 'lucide-react';
import { rolesList } from '../../constants/profileConstants';

export default function ProfileHeader({ currentUser, activeRole, onLogout }) {
  const roleDetails = rolesList.find((r) => r.name === activeRole) || rolesList[2];

  return (
    <div className="premium-card min-h-[90px] flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-r from-white/95 to-slate-50/95 relative overflow-hidden">
      
      <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-brand-teal/5 blur-2xl pointer-events-none"></div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md ring-4 ring-brand-teal/10" />
        
        <div className="text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-2.5">
            <h2 className="text-xl font-bold text-brand-blue">{currentUser.name}</h2>
            <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${roleDetails.colorClass}`}>
              {roleDetails.label}
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1.5 flex items-center justify-center md:justify-start gap-1.5 font-medium">
            <Mail size={14} />
            {currentUser.email}
          </p>
          <p className="text-slate-400 text-xs mt-1 font-medium italic">
            ID: {currentUser.id}
          </p>
        </div>
      </div>

      <button
        onClick={onLogout}
        className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 transition-all font-semibold rounded-xl text-xs flex items-center gap-2 border border-rose-500/20 cursor-pointer">
        
        <LogOut size={14} />
        Çıkış Yap
      </button>
    </div>);

}
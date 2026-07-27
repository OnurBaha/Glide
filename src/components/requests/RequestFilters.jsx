import React from 'react';
import { Search, X } from 'lucide-react';

export default function RequestFilters({
  tabGroup,
  setTabGroup,
  setStatusTab,
  projectFilter,
  setProjectFilter,
  projects,
  searchQuery,
  setSearchQuery,
  isSearchOpen,
  setIsSearchOpen,
  activeRole
}) {
  return (
    <>
      <div className="flex bg-slate-100/50 p-1 rounded-xl w-full sm:w-auto shrink-0">
        <button
          type="button"
          onClick={() => setTabGroup('inbox')}
          className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'inbox'
            ? 'bg-white text-brand-teal shadow-xs'
            : 'bg-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          Gelen Kutusu
        </button>
        <button
          type="button"
          onClick={() => {
            setTabGroup('outbox');
            setStatusTab('all');
          }}
          className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'outbox'
            ? 'bg-white text-brand-teal shadow-xs'
            : 'bg-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          Gönderilenler
        </button>
        <button
          type="button"
          onClick={() => {
            setTabGroup('archive');
            setStatusTab('all');
          }}
          className={`px-4 py-1.5 text-[10px] font-bold transition-all rounded-lg border-none cursor-pointer ${tabGroup === 'archive'
            ? 'bg-white text-brand-teal shadow-xs'
            : 'bg-transparent text-slate-500 hover:text-slate-700'
            }`}
        >
          Arşiv
        </button>
      </div>

      <div className="relative shrink-0 w-full sm:w-44">
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="w-full pl-3 pr-8 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg outline-none focus:bg-white focus:border-brand-cyan transition-all text-slate-700 font-medium cursor-pointer appearance-none"
        >
          <option value="all">Tüm Projeler</option>
          {projects.map((proj) => (
            <option key={proj.id} value={proj.id}>
              {proj.name}
            </option>
          ))}
        </select>
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>

      {isSearchOpen ? (
        <div className="flex items-center gap-1.5 animate-fade-in shrink-0">
          <div className="relative w-full sm:w-48">
            <input
              type="text"
              placeholder="Talep ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-7 pr-7 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg outline-none focus:bg-white focus:border-brand-cyan transition-all text-slate-700 font-medium"
              autoFocus
            />
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              <Search size={12} />
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs bg-transparent border-none cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              setSearchQuery('');
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer border-none bg-transparent flex items-center justify-center shrink-0"
            title="Aramayı Kapat"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="p-1.5 text-slate-500 hover:text-brand-teal hover:bg-slate-100 rounded-lg transition-all cursor-pointer border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0"
          title="Talep Ara"
        >
          <Search size={14} />
        </button>
      )}
    </>
  );
}

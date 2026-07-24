import React from 'react';
import { Search, Filter, X } from 'lucide-react';

export default function FilterSearchBar({
  searchQuery = '',
  setSearchQuery,
  placeholder = 'Ara...',
  isFiltersOpen = false,
  setIsFiltersOpen,
  activeFiltersCount = 0,
  onClearFilters,
  children
}) {
  return (
    <div className="flex flex-col gap-3 w-full mb-4">
      <div className="flex items-center gap-2 w-full">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-slate-50 border border-slate-200 focus:border-brand-teal focus:bg-white pl-9 pr-8 py-2 rounded-xl text-xs outline-none transition-all text-slate-700 font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery && setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer p-0.5"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {setIsFiltersOpen && (
          <button
            type="button"
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isFiltersOpen || activeFiltersCount > 0
                ? 'bg-brand-teal/10 border-brand-teal/30 text-brand-teal'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Filter size={13} />
            <span className="hidden sm:inline">Filtrele</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-brand-teal text-white text-[9px] flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
          </button>
        )}
      </div>

      {isFiltersOpen && children && (
        <div className="p-4 bg-slate-50/80 border border-slate-200/80 rounded-2xl animate-in fade-in duration-200 flex flex-wrap items-center justify-between gap-3 text-left">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {children}
          </div>

          {onClearFilters && activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-[10px] font-bold text-rose-500 hover:text-rose-600 underline bg-transparent border-none cursor-pointer"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { FileText, Trash2, ChevronDown, Search, Image, FileArchive, File, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

export default function DocSidebar({
  projects = [],
  projectFilter,
  setProjectFilter,
  searchQuery,
  setSearchQuery,
  filteredDocs = [],
  activeDocId,
  onSelectDoc,
  onDeleteDoc,
  getTextSnippet,
  onOpenCreateModal
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Reset to page 1 when search or project filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [projectFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / itemsPerPage));

  const paginatedDocs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredDocs.slice(start, start + itemsPerPage);
  }, [filteredDocs, currentPage, itemsPerPage]);

  const getDocIcon = (doc, isActive) => {
    const iconClass = isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400';
    if (!doc.isFile) {
      return <FileText size={16} className={iconClass} />;
    }
    const type = doc.fileType;
    if (type?.startsWith('image/')) {
      return <Image size={16} className={iconClass} />;
    }
    if (type === 'application/pdf') {
      return <FileText size={16} className={isActive ? 'text-rose-500' : 'text-rose-400'} />;
    }
    if (type?.includes('zip') || type?.includes('rar') || type?.includes('archive')) {
      return <FileArchive size={16} className={isActive ? 'text-amber-500' : 'text-amber-400'} />;
    }
    return <File size={16} className={iconClass} />;
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-md rounded-3xl p-6 text-left flex flex-col gap-6">
      
      {/* Top Filter & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-3xl">
          {/* Project Filter */}
          <div className="relative min-w-[200px]">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none appearance-none cursor-pointer font-bold transition-all focus:border-indigo-500"
            >
              <option value="all">Tüm Belgeler ({filteredDocs.length})</option>
              <option value="global">Genel / Projesiz Belgeler</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>

          {/* Search Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Başlık veya içerikte ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none placeholder-slate-400 font-semibold focus:border-indigo-500 transition-all"
            />
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Action Button & Page Pagination Nav */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-2xl shadow-sm hover:scale-105 transition-all cursor-pointer border-none flex items-center gap-1.5 active:scale-95"
          >
            <Plus size={15} />
            <span>Yeni Belge</span>
          </button>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200/80 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer border-none transition-colors"
                title="Önceki Sayfa"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-xs font-black text-slate-700 dark:text-slate-300 px-2">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer border-none transition-colors"
                title="Sonraki Sayfa"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Grid of Document Cards (6 items per page) */}
      {paginatedDocs.length === 0 ? (
        <div className="py-10 text-center text-slate-400 font-medium italic">
          Kriterlere eşleşen belge bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {paginatedDocs.map((doc) => {
            const isActive = activeDocId === doc.id;
            const docProj = projects.find((p) => p.id === doc.projectId);
            return (
              <div
                key={doc.id}
                onClick={() => onSelectDoc(doc.id)}
                className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 relative group ${
                  isActive
                    ? 'bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/50 shadow-md ring-2 ring-indigo-500/30'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800/90 hover:border-indigo-500/30 hover:shadow-md hover:scale-[1.02]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 truncate">
                      {getDocIcon(doc, isActive)}
                      <span
                        className={`text-xs font-extrabold truncate ${
                          isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {doc.title || 'Başlıksız Belge'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => onDeleteDoc(doc.id, e)}
                      className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-1 rounded-lg cursor-pointer bg-transparent border-none shrink-0"
                      title="Sil"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-medium text-left">
                    {getTextSnippet(doc.content)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 min-w-0">
                  <span
                    className="text-[9px] font-extrabold px-2 py-0.5 rounded-md border uppercase whitespace-nowrap truncate max-w-[110px] inline-block"
                    title={docProj?.name || 'Genel'}
                    style={{
                      backgroundColor: docProj?.color ? `${docProj.color}15` : '#6366f115',
                      color: docProj?.color || '#6366f1',
                      borderColor: docProj?.color ? `${docProj.color}40` : '#6366f140',
                    }}
                  >
                    {docProj?.name || 'Genel'}
                  </span>
                  {doc.sharedWithGuest && (
                    <span className="text-[9px] font-extrabold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                      Paylaşıldı
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
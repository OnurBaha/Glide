import React from 'react';
import { FileText, Trash2, Image, FileArchive, File } from 'lucide-react';

export default function DocSidebar({
  projects = [],
  docs = [],
  filteredDocs = [],
  activeDocId,
  onSelectDoc,
  onDeleteDoc
}) {
  const list = filteredDocs.length > 0 ? filteredDocs : docs;

  const getTextSnippet = (content = '') => {
    return content
      .replace(/[#*`>_~[\]()-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 85);
  };

  const getDocIcon = (doc, isActive) => {
    const cls = isActive ? 'text-indigo-600 dark:text-indigo-400 shrink-0' : 'text-slate-400 shrink-0';
    if (!doc.isFile) return <FileText size={14} className={cls} />;
    const type = doc.fileType || '';
    if (type.startsWith('image/')) return <Image size={14} className={cls} />;
    if (type === 'application/pdf') return <FileText size={14} className="text-rose-500 shrink-0" />;
    if (type.includes('zip') || type.includes('rar')) return <FileArchive size={14} className="text-amber-500 shrink-0" />;
    return <File size={14} className={cls} />;
  };

  if (list.length === 0) {
    return (
      <div className="py-10 px-3 text-center text-xs text-slate-400 dark:text-slate-500">
        Eşleşen doküman bulunamadı.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70 pr-1">
      {list.map((doc) => {
        const isActive = activeDocId === doc.id;
        const docProj = projects.find((p) => p.id === doc.projectId);
        const snippet = getTextSnippet(doc.content);

        return (
          <div
            key={doc.id}
            onClick={() => onSelectDoc(doc.id)}
            className={`group py-3 px-2.5 -mx-1 rounded-lg transition-colors cursor-pointer text-left ${
              isActive
                ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {getDocIcon(doc, isActive)}
                <span
                  className={`text-[13px] font-medium truncate ${
                    isActive
                      ? 'text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {doc.title || 'Başlıksız Doküman'}
                </span>
              </div>

              {onDeleteDoc && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDoc(doc.id);
                  }}
                  className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded bg-transparent border-0 cursor-pointer shrink-0"
                  title="Sil"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>

            {snippet && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 pl-5 leading-relaxed">
                {snippet}
              </p>
            )}

            <div className="flex items-center gap-2 mt-2 pl-5">
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: docProj?.color || '#6366f1' }}
              />
              <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                {docProj?.name || 'Genel'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

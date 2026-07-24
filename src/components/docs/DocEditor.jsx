import React from 'react';
import {
  Heading1, Heading2, Heading3, Bold, Italic,
  CheckSquare, Link, AtSign, Hash, HelpCircle,
  Paperclip, Upload, Trash2, Image, FileText, FileArchive, File
} from 'lucide-react';

export default function DocEditor({
  activeDoc,
  textareaRef,
  insertAtCursor,
  showUserDropdown,
  setShowUserDropdown,
  showTaskDropdown,
  setShowTaskDropdown,
  people = [],
  workItems = [],
  onContentChange,
  onTitleChange,
  onOpenLinkModal,
  onAttachFile,
  onDeleteAttachment
}) {
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return <Image size={15} className="text-indigo-600 dark:text-indigo-400" />;
    if (fileType === 'application/pdf') return <FileText size={15} className="text-rose-500" />;
    if (fileType?.includes('zip') || fileType?.includes('rar') || fileType?.includes('archive')) return <FileArchive size={15} className="text-amber-500" />;
    return <File size={15} className="text-slate-400" />;
  };

  return (
    <div className="flex flex-col h-full gap-4 text-left">
      {/* Title Input */}
      <div>
        <input
          type="text"
          value={activeDoc.title || ''}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Sayfa Başlığı"
          className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white bg-transparent border-none outline-none focus:ring-0 placeholder-slate-300 dark:placeholder-slate-600 w-full p-0"
        />
      </div>

      {/* Editor Toolbar */}
      <div className="flex flex-col gap-3 flex-1 min-h-0">
        <div className="flex items-center gap-1.5 p-2 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl flex-wrap relative">
          <button
            type="button"
            onClick={() => insertAtCursor('# ')}
            title="Heading 1"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Heading1 size={16} />
          </button>
          <button
            type="button"
            onClick={() => insertAtCursor('## ')}
            title="Heading 2"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Heading2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => insertAtCursor('### ')}
            title="Heading 3"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Heading3 size={16} />
          </button>

          <span className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1"></span>

          <button
            type="button"
            onClick={() => insertAtCursor('**Kalın**')}
            title="Kalın"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => insertAtCursor('*Eğik*')}
            title="Eğik"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Italic size={16} />
          </button>

          <span className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1"></span>

          <button
            type="button"
            onClick={() => insertAtCursor('- [ ] Görev')}
            title="Yapılacak Listesi (Checklist)"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <CheckSquare size={16} />
          </button>
          <button
            type="button"
            onClick={onOpenLinkModal}
            title="Bağlantı (Link)"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-600 dark:text-slate-300 cursor-pointer bg-transparent border-none transition-colors"
          >
            <Link size={16} />
          </button>

          <span className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1"></span>

          <button
            type="button"
            onClick={() => {
              setShowUserDropdown(!showUserDropdown);
              setShowTaskDropdown(false);
            }}
            title="Kişi Bahset (@)"
            className={`p-2 rounded-xl cursor-pointer border-none transition-colors ${
              showUserDropdown
                ? 'bg-indigo-600 text-white'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 bg-transparent'
            }`}
          >
            <AtSign size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setShowTaskDropdown(!showTaskDropdown);
              setShowUserDropdown(false);
            }}
            title="Görev Bahset (#)"
            className={`p-2 rounded-xl cursor-pointer border-none transition-colors ${
              showTaskDropdown
                ? 'bg-indigo-600 text-white'
                : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 bg-transparent'
            }`}
          >
            <Hash size={16} />
          </button>

          {showUserDropdown && (
            <div className="absolute top-12 left-44 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl rounded-2xl w-52 py-1.5 max-h-52 overflow-y-auto">
              {people.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    insertAtCursor(`@${p.name} `);
                    setShowUserDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <img src={p.avatar} className="w-5 h-5 rounded-full object-cover" alt="" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">{p.name}</span>
                </button>
              ))}
            </div>
          )}

          {showTaskDropdown && (
            <div className="absolute top-12 left-52 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl rounded-2xl w-68 py-1.5 max-h-52 overflow-y-auto">
              {workItems
                .filter((task) => task.projectId === activeDoc.projectId)
                .map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      insertAtCursor(`#${task.id} `);
                      setShowTaskDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 flex flex-col gap-0.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 cursor-pointer bg-transparent border-none"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] text-slate-400 font-bold">
                        #{task.id}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full uppercase font-black border ${
                          task.priority === 'HIGH'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                            : task.priority === 'MEDIUM'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {task.priority || 'MEDIUM'}
                      </span>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {task.title}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Editor Textarea */}
        <textarea
          id="wiki-textarea"
          ref={textareaRef}
          value={activeDoc.content || ''}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Buraya yazın... (Markdown desteklenir. Kalın için **metin**, eğik için *metin*, checklist için - [ ] Görev, etiketler için @Kişi veya #Görev yazabilirsiniz.)"
          className="w-full p-4 bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl text-sm text-slate-800 dark:text-slate-100 outline-none resize-none font-sans leading-relaxed flex-1 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 min-h-[300px]"
        />

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100/60 dark:bg-slate-800/60 px-4 py-2.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
          <HelpCircle size={14} className="text-indigo-500 shrink-0" />
          <span>
            İpucu: Editörde @ ile kişileri, # ile iş öğelerini etiketleyebilir veya yukarıdaki araç çubuğunu kullanabilirsiniz.
          </span>
        </div>

        {!activeDoc.isFile && (
          <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4 text-left">
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                <Paperclip size={14} />
                <span>Ekli Dosyalar ({activeDoc.attachments?.length || 0})</span>
              </h5>
              <label className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-sm">
                <Upload size={13} />
                <span>Dosya Ekle</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) onAttachFile(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {activeDoc.attachments && activeDoc.attachments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-40 overflow-y-auto pr-1">
                {activeDoc.attachments.map((file) => (
                  <div key={file.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl hover:bg-slate-100/60 dark:hover:bg-slate-800 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 rounded-xl flex items-center justify-center shrink-0">
                        {getFileIcon(file.type)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block truncate max-w-[130px] md:max-w-[160px]" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block font-semibold mt-0.5">
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteAttachment(file.id)}
                      className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500 rounded-lg transition-colors bg-transparent border-none cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-medium italic">Henüz ekli dosya bulunmuyor.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
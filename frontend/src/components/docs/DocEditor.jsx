import React, { useState, useRef, useEffect } from 'react';
import {
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Code,
  CheckSquare,
  Save,
  X
} from 'lucide-react';

export default function DocEditor({
  initialTitle = '',
  initialContent = '',
  onSave,
  onCancel
}) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const textareaRef = useRef(null);

  useEffect(() => {
    setTitle(initialTitle);
    setContent(initialContent);
  }, [initialTitle, initialContent]);

  const insertAtCursor = (snippet) => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => prev + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = content.substring(0, start) + snippet + content.substring(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  return (
    <div className="flex flex-col h-full gap-4 text-left">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Doküman başlığı..."
        className="text-xl font-semibold text-slate-900 dark:text-white bg-transparent border-0 border-b border-slate-200/80 dark:border-slate-800 pb-2 outline-none focus:border-indigo-500 placeholder-slate-400 w-full"
      />

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 p-1 bg-slate-100/80 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg">
          {[
            { icon: Heading1, snippet: '# ', label: 'Başlık 1' },
            { icon: Heading2, snippet: '## ', label: 'Başlık 2' },
            { icon: Heading3, snippet: '### ', label: 'Başlık 3' },
            { icon: Bold, snippet: '**kalın**', label: 'Kalın' },
            { icon: Italic, snippet: '*eğik*', label: 'Eğik' },
            { icon: Code, snippet: '`kod`', label: 'Satır içi kod' },
            { icon: CheckSquare, snippet: '- [ ] Görev\n', label: 'Yapılacaklar' }
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                onClick={() => insertAtCursor(tool.snippet)}
                title={tool.label}
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer border-0 bg-transparent transition-colors"
              >
                <Icon size={14} />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer bg-transparent"
            >
              <X size={13} />
              <span>İptal</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSave && onSave({ title: title.trim() || 'Başlıksız Doküman', content })}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer border-0 transition-colors"
          >
            <Save size={13} />
            <span>Kaydet</span>
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Markdown ile yazmaya başlayın... (# Başlık, **kalın**, `kod`, - [ ] görev)"
        className="w-full flex-1 min-h-[420px] p-4 bg-slate-50/50 dark:bg-[#11141c] border border-slate-200/80 dark:border-slate-800 rounded-xl text-sm text-slate-800 dark:text-slate-100 outline-none resize-none font-mono leading-relaxed focus:border-indigo-500 transition-colors"
      />
    </div>
  );
}

import React from 'react';
import { CheckSquare, Square, Paperclip, Download, Image, FileText, FileArchive, File } from 'lucide-react';

export default function DocPreview({
  activeDoc,
  workItems = [],
  people = [],
  hoveredTask,
  setHoveredTask,
  onToggleChecklist
}) {
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return <Image size={14} className="text-brand-teal" />;
    if (fileType === 'application/pdf') return <FileText size={14} className="text-rose-500" />;
    if (fileType?.includes('zip') || fileType?.includes('rar') || fileType?.includes('archive')) return <FileArchive size={14} className="text-amber-500" />;
    return <File size={14} className="text-slate-400" />;
  };

  const renderInline = (text, lineIndex) => {
    let currentText = text;
    const nodes = [];
    let keyIdx = 0;

    const userNames = [...people]
      .sort((a, b) => b.name.length - a.name.length)
      .map((p) => p.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const userRegexStr = '@(' + [...userNames, 'usr-\\d+'].join('|') + ')\\b';

    while (currentText) {
      const patterns = [
        { type: 'bold', regex: /\*\*([^*]+)\*\*/ },
        { type: 'italic', regex: /\*([^*]+)\*/ },
        { type: 'link', regex: /\[([^\]]+)\]\(([^)]+)\)/ },
        { type: 'task', regex: /#(task-\d+)\b/ },
        { type: 'user', regex: new RegExp(userRegexStr, 'i') },
      ];

      let closestIndex = -1;
      let match = null;
      let matchedPattern = null;

      for (const pat of patterns) {
        const m = pat.regex.exec(currentText);
        if (m) {
          const index = m.index;
          if (closestIndex === -1 || index < closestIndex) {
            closestIndex = index;
            match = m;
            matchedPattern = pat;
          }
        }
      }

      if (closestIndex === -1) {
        nodes.push(currentText);
        break;
      }

      if (closestIndex > 0) {
        nodes.push(currentText.substring(0, closestIndex));
        currentText = currentText.substring(closestIndex);
      }

      const matchedText = match[0];
      const key = `inline-${lineIndex}-${keyIdx++}`;

      if (matchedPattern.type === 'bold') {
        nodes.push(
          <strong key={key} className="font-extrabold text-slate-900 dark:text-white">
            {match[1]}
          </strong>
        );
      } else if (matchedPattern.type === 'italic') {
        nodes.push(
          <em key={key} className="italic text-slate-700 dark:text-slate-300">
            {match[1]}
          </em>
        );
      } else if (matchedPattern.type === 'link') {
        nodes.push(
          <a
            key={key}
            href={match[2]}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-bold inline-flex items-center gap-0.5"
          >
            {match[1]}
          </a>
        );
      } else if (matchedPattern.type === 'task') {
        const taskId = match[1];
        const task = workItems.find((t) => t.id === taskId);
        if (task) {
          nodes.push(
            <span
              key={key}
              onMouseEnter={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setHoveredTask({
                  task,
                  x: rect.left + window.scrollX,
                  y: rect.top + window.scrollY - 130,
                });
              }}
              onMouseLeave={() => setHoveredTask(null)}
              className="inline-flex items-center gap-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-lg font-extrabold text-xs cursor-pointer transition-colors border border-cyan-500/20"
            >
              #{taskId}
            </span>
          );
        } else {
          nodes.push(
            <span key={key} className="text-slate-400 font-mono text-xs">
              #{taskId}
            </span>
          );
        }
      } else if (matchedPattern.type === 'user') {
        const nameOrId = match[1];
        const user = people.find(
          (p) => p.name.toLowerCase() === nameOrId.toLowerCase() || p.id === nameOrId
        );
        if (user) {
          nodes.push(
            <span
              key={key}
              className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-full font-bold text-xs border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <img src={user.avatar} alt={user.name} className="w-4 h-4 rounded-full object-cover" />
              {user.name}
            </span>
          );
        } else {
          nodes.push(matchedText);
        }
      }

      currentText = currentText.substring(matchedText.length);
    }

    return nodes;
  };

  const parseMarkdown = (text) => {
    if (!text || !text.trim()) {
      return <p className="text-slate-400 font-semibold italic text-left py-6">Boş sayfa. Yazmaya başlamak için Düzenle butonuna tıklayın...</p>;
    }

    const lines = text.split('\n');
    const elements = [];
    let inCodeBlock = false;
    let codeLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('```')) {
        if (inCodeBlock) {
          elements.push(
            <pre
              key={`code-${i}`}
              className="bg-slate-900 text-slate-100 p-4 rounded-2xl font-mono text-xs my-4 overflow-x-auto border border-slate-800 shadow-sm"
            >
              <code>{codeLines.join('\n')}</code>
            </pre>
          );
          codeLines = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        continue;
      }

      if (inCodeBlock) {
        codeLines.push(line);
        continue;
      }

      if (line.startsWith('# ')) {
        elements.push(
          <h1 key={i} className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-6 mb-3 border-b border-slate-100 dark:border-slate-800 pb-2 text-left tracking-tight">
            {renderInline(line.slice(2), i)}
          </h1>
        );
        continue;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h2 key={i} className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-5 mb-2.5 text-left tracking-tight">
            {renderInline(line.slice(3), i)}
          </h2>
        );
        continue;
      }
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={i} className="text-base sm:text-lg font-extrabold text-slate-800 dark:text-slate-100 mt-4 mb-2 text-left">
            {renderInline(line.slice(4), i)}
          </h3>
        );
        continue;
      }

      const checklistMatch = line.match(/^(\s*)-\s+\[([ xX])\]\s+(.*)/);
      if (checklistMatch) {
        const indent = checklistMatch[1];
        const isChecked = checklistMatch[2].toLowerCase() === 'x';
        const content = checklistMatch[3];
        elements.push(
          <div
            key={i}
            className="flex items-start gap-2.5 my-1.5 group select-none"
            style={{ paddingLeft: `${indent.length * 12}px` }}
          >
            <button
              type="button"
              onClick={() => onToggleChecklist(i, isChecked)}
              className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-none"
            >
              {isChecked ? (
                <CheckSquare size={17} className="text-indigo-600 dark:text-indigo-400" />
              ) : (
                <Square size={17} />
              )}
            </button>
            <span
              className={`text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-sans font-medium ${
                isChecked ? 'line-through text-slate-400 dark:text-slate-500' : ''
              }`}
            >
              {renderInline(content, i)}
            </span>
          </div>
        );
        continue;
      }

      if (line.startsWith('- ')) {
        elements.push(
          <div key={i} className="flex items-start gap-2.5 my-1.5 pl-2 text-left">
            <span className="text-indigo-500 font-bold mt-1">•</span>
            <span className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-sans font-medium">
              {renderInline(line.slice(2), i)}
            </span>
          </div>
        );
        continue;
      }

      if (line.trim() === '') {
        elements.push(<div key={i} className="h-3"></div>);
        continue;
      }

      elements.push(
        <p key={i} className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-sans font-medium my-2 text-left">
          {renderInline(line, i)}
        </p>
      );
    }

    return <div className="space-y-1 text-left">{elements}</div>;
  };

  return (
    <div className="flex-1 py-1 overflow-y-auto no-scrollbar relative min-h-0">
      {parseMarkdown(activeDoc.content)}

      {activeDoc.attachments && activeDoc.attachments.length > 0 && (
        <div className="mt-8 border-t border-slate-100 pt-4 text-left">
          <h5 className="text-[10px] font-bold text-brand-teal uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Paperclip size={12} />
            <span>Ekli Dosyalar ({activeDoc.attachments.length})</span>
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeDoc.attachments.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-xl hover:shadow-2xs transition-all duration-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 bg-white border border-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-slate-700 block truncate max-w-[130px] md:max-w-[160px]" title={file.name}>
                      {file.name}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 font-semibold">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                </div>
                <a
                  href={file.data}
                  download={file.name}
                  className="p-1.5 hover:bg-slate-200 text-brand-teal hover:text-brand-teal/80 rounded-lg transition-colors"
                >
                  <Download size={13} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {hoveredTask && (
        <div
          className="absolute z-50 bg-white border border-slate-200/80 rounded-xl p-3 shadow-xl w-60 text-left pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95"
          style={{ top: hoveredTask.y - 120, left: 10 }}
        >
          <div className="flex justify-between items-start mb-1.5">
            <span className="text-[8px] font-bold text-slate-400 font-mono">#{hoveredTask.task.id}</span>
            <span
              className={`text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${hoveredTask.task.priority === 'HIGH'
                ? 'bg-rose-50 text-rose-600 border border-rose-100'
                : hoveredTask.task.priority === 'MEDIUM'
                  ? 'bg-amber-50 text-amber-600 border border-amber-100'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
            >
              {hoveredTask.task.priority}
            </span>
          </div>
          <h4 className="text-xs font-bold text-brand-blue mb-1 line-clamp-1">
            {hoveredTask.task.title}
          </h4>
          <p className="text-[9px] text-slate-500 line-clamp-2 mb-2 leading-relaxed">
            {hoveredTask.task.desc}
          </p>
          <div className="flex justify-between items-center border-t border-slate-100 pt-2">
            <div className="flex items-center gap-1">
              <div
                className={`w-1.5 h-1.5 rounded-full ${hoveredTask.task.status === 'todo'
                  ? 'bg-cyan-500'
                  : hoveredTask.task.status === 'in_progress'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                  }`}
              />
              <span className="text-[9px] font-medium text-slate-500 capitalize">
                {hoveredTask.task.status === 'todo'
                  ? 'Yapılacak'
                  : hoveredTask.task.status === 'in_progress'
                    ? 'Devam Ediyor'
                    : 'Tamamlandı'}
              </span>
            </div>
            {hoveredTask.task.assigneeId && (
              <img
                src={people.find((p) => p.id === hoveredTask.task.assigneeId)?.avatar}
                className="w-3.5 h-3.5 rounded-full object-cover"
                alt="Assignee"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
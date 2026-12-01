import React, { useMemo, useCallback } from 'react';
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
    if (fileType?.startsWith('image/')) return <Image size={14} className="text-indigo-500" />;
    if (fileType === 'application/pdf') return <FileText size={14} className="text-rose-500" />;
    if (fileType?.includes('zip') || fileType?.includes('rar') || fileType?.includes('archive')) {
      return <FileArchive size={14} className="text-amber-500" />;
    }
    return <File size={14} className="text-slate-400" />;
  };

  const userRegex = useMemo(() => {
    const userNames = [...people]
      .sort((a, b) => b.name.length - a.name.length)
      .map((p) => p.name.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'));
    return new RegExp('@(' + [...userNames, 'usr-\\d+'].join('|') + ')\\b', 'i');
  }, [people]);

  const renderInline = useCallback((text, lineIndex) => {
    let currentText = text;
    const nodes = [];
    let keyIdx = 0;

    while (currentText) {
      const patterns = [
        { type: 'code', regex: /`([^`]+)`/ },
        { type: 'bold', regex: /\*\*([^*]+)\*\*/ },
        { type: 'italic', regex: /\*([^*]+)\*/ },
        { type: 'link', regex: /\[([^\]]+)\]\(([^)]+)\)/ },
        { type: 'task', regex: /#(task-\d+|w-\d+)\b/ },
        { type: 'user', regex: userRegex }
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

      if (matchedPattern.type === 'code') {
        nodes.push(
          <code
            key={key}
            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[12px] border border-slate-200/80 dark:border-slate-700"
          >
            {match[1]}
          </code>
        );
      } else if (matchedPattern.type === 'bold') {
        nodes.push(
          <strong key={key} className="font-semibold text-slate-900 dark:text-white">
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
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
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
                if (!setHoveredTask) return;
                const rect = e.currentTarget.getBoundingClientRect();
                setHoveredTask({ task, x: rect.left, y: rect.top });
              }}
              onMouseLeave={() => setHoveredTask && setHoveredTask(null)}
              className="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-mono text-xs cursor-pointer"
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
              className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-full font-medium text-xs"
            >
              {user.avatar && <img src={user.avatar} alt={user.name} className="w-3.5 h-3.5 rounded-full object-cover" />}
              @{user.name}
            </span>
          );
        } else {
          nodes.push(matchedText);
        }
      }

      currentText = currentText.substring(matchedText.length);
    }

    return nodes;
  }, [userRegex, workItems, people, setHoveredTask]);

  const parseMarkdown = (text) => {
    if (!text || !text.trim()) {
      return (
        <p className="text-slate-400 text-sm italic text-left py-6">
          Boş sayfa. Yazmaya başlamak için Düzenle butonuna tıklayın.
        </p>
      );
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
              className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs my-4 overflow-x-auto border border-slate-800"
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
          <h1 key={i} className="text-2xl font-semibold text-slate-900 dark:text-white mt-5 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 tracking-tight">
            {renderInline(line.slice(2), i)}
          </h1>
        );
        continue;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h2 key={i} className="text-lg font-semibold text-slate-900 dark:text-white mt-5 mb-2 tracking-tight">
            {renderInline(line.slice(3), i)}
          </h2>
        );
        continue;
      }
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={i} className="text-base font-semibold text-slate-800 dark:text-slate-100 mt-4 mb-1.5">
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
            className="flex items-start gap-2.5 my-1.5 select-none"
            style={{ paddingLeft: `${indent.length * 12}px` }}
          >
            <button
              type="button"
              onClick={() => onToggleChecklist && onToggleChecklist(i, isChecked)}
              className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-0 p-0"
            >
              {isChecked ? <CheckSquare size={15} className="text-indigo-600 dark:text-indigo-400" /> : <Square size={15} />}
            </button>
            <span className={`text-sm leading-relaxed ${isChecked ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
              {renderInline(content, i)}
            </span>
          </div>
        );
        continue;
      }

      const orderedMatch = line.match(/^(\d+)\.\s+(.*)/);
      if (orderedMatch) {
        elements.push(
          <div key={i} className="flex items-start gap-2.5 my-1.5 pl-1 text-left">
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums mt-0.5 w-4 shrink-0">
              {orderedMatch[1]}.
            </span>
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {renderInline(orderedMatch[2], i)}
            </span>
          </div>
        );
        continue;
      }

      if (line.startsWith('- ')) {
        elements.push(
          <div key={i} className="flex items-start gap-2.5 my-1.5 pl-2 text-left">
            <span className="text-indigo-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {renderInline(line.slice(2), i)}
            </span>
          </div>
        );
        continue;
      }

      if (line.trim() === '') {
        elements.push(<div key={i} className="h-2.5" />);
        continue;
      }

      elements.push(
        <p key={i} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed my-1.5 text-left">
          {renderInline(line, i)}
        </p>
      );
    }

    return <div className="space-y-0.5 text-left max-w-3xl">{elements}</div>;
  };

  return (
    <div className="flex-1 py-2 overflow-y-auto relative min-h-0">
      {parseMarkdown(activeDoc?.content)}

      {activeDoc?.attachments && activeDoc.attachments.length > 0 && (
        <div className="mt-8 border-t border-slate-200/80 dark:border-slate-800 pt-4 text-left max-w-3xl">
          <h5 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
            <Paperclip size={13} />
            <span>Ekli Dosyalar ({activeDoc.attachments.length})</span>
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeDoc.attachments.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-slate-800 rounded-lg"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-md flex items-center justify-center shrink-0">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 block truncate" title={file.name}>
                      {file.name}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                </div>
                <a
                  href={file.data}
                  download={file.name}
                  className="p-1.5 text-slate-400 hover:text-indigo-500 rounded transition-colors"
                >
                  <Download size={13} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {hoveredTask && (
        <div className="fixed z-50 bg-white dark:bg-[#141822] border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xl w-60 text-left pointer-events-none"
          style={{ top: Math.max(16, hoveredTask.y - 110), left: Math.max(16, hoveredTask.x) }}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-slate-400 font-mono">#{hoveredTask.task.id}</span>
            <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400">
              {hoveredTask.task.priority}
            </span>
          </div>
          <h4 className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
            {hoveredTask.task.title}
          </h4>
          {hoveredTask.task.desc && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
              {hoveredTask.task.desc}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

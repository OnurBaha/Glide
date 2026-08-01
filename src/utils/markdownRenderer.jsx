import React from 'react';

export function renderMarkdownText(text) {
  if (!text) return null;
  const lines = text.split('\n');

  return lines.map((line, idx) => {
    if (line.startsWith('### ')) {
      return (
        <h3 key={idx} className="text-base font-bold text-slate-800 dark:text-slate-100 mt-4 mb-2">
          {line.replace('### ', '')}
        </h3>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h2 key={idx} className="text-lg font-bold text-slate-900 dark:text-white mt-5 mb-2 border-b border-slate-200 dark:border-slate-800 pb-1">
          {line.replace('## ', '')}
        </h2>
      );
    }
    if (line.startsWith('# ')) {
      return (
        <h1 key={idx} className="text-xl font-extrabold text-slate-900 dark:text-white mt-6 mb-3">
          {line.replace('# ', '')}
        </h1>
      );
    }
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const content = line.trim().substring(2);
      return (
        <li key={idx} className="ml-4 list-disc text-slate-700 dark:text-slate-300 my-1">
          {formatInlineStyles(content)}
        </li>
      );
    }
    if (line.trim().startsWith('> ')) {
      return (
        <blockquote key={idx} className="border-l-4 border-indigo-500 pl-3 py-1 my-2 bg-indigo-50/50 dark:bg-indigo-950/20 text-slate-700 dark:text-slate-300 rounded-r text-sm">
          {formatInlineStyles(line.trim().substring(2))}
        </blockquote>
      );
    }
    if (!line.trim()) {
      return <div key={idx} className="h-2" />;
    }
    return (
      <p key={idx} className="text-slate-700 dark:text-slate-300 my-1 leading-relaxed">
        {formatInlineStyles(line)}
      </p>
    );
  });
}

function formatInlineStyles(text) {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i} className="italic">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-xs rounded border border-slate-200 dark:border-slate-700">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

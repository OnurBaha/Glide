import React from 'react';
import { Check, Plus, AlertCircle, Calendar, User, FolderKanban } from 'lucide-react';

export default function TaskSuggestionCard({ task, onApprove, isActed }) {
  if (!task) return null;

  return (
    <div className="mt-3 p-4 bg-white dark:bg-[#0c101d] rounded-xl border border-indigo-200 dark:border-indigo-900/50 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-semibold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md">
              AI Önerilen Görev
            </span>
            {task.priority && (
              <span className={`px-2 py-0.5 text-xs font-medium rounded-md ${
                task.priority === 'HIGH' 
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' 
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              }`}>
                {task.priority}
              </span>
            )}
          </div>
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">
            {task.title}
          </h4>
          {task.desc && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
              {task.desc}
            </p>
          )}
        </div>

        <button
          onClick={() => !isActed && onApprove(task)}
          disabled={isActed}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            isActed
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-default'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow active:scale-95'
          }`}
        >
          {isActed ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Oluşturuldu
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              Görevi Ekle
            </>
          )}
        </button>
      </div>
    </div>
  );
}

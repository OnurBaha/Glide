import React from 'react';
import { Check, Sparkles, FolderPlus, Layers, CheckSquare } from 'lucide-react';

export default function ProjectPlanCard({ plan, onApprove, isActed }) {
  if (!plan) return null;

  const modulesCount = plan.modules?.length || 0;
  const tasksCount = plan.tasks?.length || 0;

  return (
    <div className="mt-3 p-4 bg-gradient-to-br from-indigo-50/70 to-purple-50/70 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-xl border border-indigo-200 dark:border-indigo-800 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-600 text-white rounded-lg">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              {plan.projectName || 'AI Proje Mimarisi'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {modulesCount} Modül • {tasksCount} Görev Önerisi
            </p>
          </div>
        </div>

        <button
          onClick={() => !isActed && onApprove(plan)}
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
              Proje Oluşturuldu
            </>
          ) : (
            <>
              <FolderPlus className="w-3.5 h-3.5" />
              Projeyi Kurgula
            </>
          )}
        </button>
      </div>

      {plan.modules && plan.modules.length > 0 && (
        <div className="space-y-2 mt-2 pt-2 border-t border-indigo-100 dark:border-indigo-900/40">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
            Planlanan Modüller:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {plan.modules.map((m, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-900/70 px-2 py-1 rounded border border-slate-200/50 dark:border-slate-800/50">
                <Layers className="w-3 h-3 text-indigo-500" />
                <span className="truncate">{m.name || m.title || m}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { getAutomationConditionKey } from '../../utils/automationUtils';
import { parseActionRule } from '../../utils/automationConfig';

export default function AutomationList({
  automations = [],
  selectedRuleForTest,
  onSelectRuleForTest,
  onToggleActive,
  onDeleteRule,
  getTriggerLabel,
  getConditionLabel,
  getActionLabel,
  getActionIcon
}) {
  return (
    <div className="space-y-3 text-left">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Otomasyon Kuralları
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Test etmek için bir kurala tıklayın.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500 tabular-nums">
          {automations.length} kural
        </span>
      </div>

      {automations.length === 0 ? (
        <div className="py-12 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Tanımlı kural bulunmuyor.</p>
          <p className="text-[11px] mt-1">Sağ üstten "Yeni Kural" ile ilk otomasyonu oluşturabilirsiniz.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {automations.map((rule) => {
            const isSelected = selectedRuleForTest && selectedRuleForTest.id === rule.id;
            const conditionVal = getAutomationConditionKey(rule);
            const { parsedAction, actionDetail } = parseActionRule(rule);

            return (
              <div
                key={rule.id}
                onClick={() => onSelectRuleForTest(rule)}
                className={`p-3.5 rounded-xl border transition-colors cursor-pointer space-y-2.5 ${
                  isSelected
                    ? 'bg-indigo-50/40 dark:bg-indigo-500/[0.07] border-indigo-400 dark:border-indigo-500/60'
                    : 'bg-white dark:bg-[#11141c] border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${rule.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <h4 className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate">
                      {rule.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onToggleActive(rule.id)}
                      className={`p-1 rounded-md transition-colors border-0 bg-transparent cursor-pointer ${
                        rule.active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                      }`}
                      title={rule.active ? 'Devre Dışı Bırak' : 'Etkinleştir'}
                    >
                      {rule.active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteRule(rule.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors border-0 bg-transparent cursor-pointer"
                      title="Sil"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 items-center text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 text-[10px] uppercase">Eğer</span>
                  <span className="bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded text-slate-700 dark:text-slate-200 font-medium">
                    {getTriggerLabel(rule.trigger)}
                  </span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 text-[10px] uppercase">Ve</span>
                  <span className="bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded text-slate-700 dark:text-slate-200 font-medium">
                    {getConditionLabel(conditionVal, rule)}
                  </span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 text-[10px] uppercase">→</span>
                  <span className="bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-medium inline-flex items-center gap-1">
                    {getActionIcon(parsedAction, rule)}
                    <span>{getActionLabel(parsedAction, rule)}</span>
                    {actionDetail && <span className="text-[10px] opacity-75 font-mono">({actionDetail})</span>}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

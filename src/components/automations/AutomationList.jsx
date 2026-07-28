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
    <div className="lg:col-span-7 flex flex-col gap-4">
      <div className="flex justify-between items-center bg-white dark:bg-slate-800/60 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm text-left">
        <div>
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">Otomasyon Kuralları ({automations.length})</h3>
          <p className="text-[10px] text-slate-400 font-light mt-0.5">Süreçleri otomatik çalıştırmak için oluşturulan aktif tetikleyiciler.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {automations.length === 0 ?
        <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700 border-dashed rounded-2xl text-slate-400 text-left px-6">
            <span className="text-xs font-semibold block text-slate-600 dark:text-slate-300">Tanımlı kural bulunmuyor.</span>
            <p className="text-[10px] mt-1">İlk otomasyon kuralınızı oluşturmak için "Yeni Kural" butonunu kullanın.</p>
          </div> :

        automations.map((rule) => {
          const isSelected = selectedRuleForTest && selectedRuleForTest.id === rule.id;

          const conditionVal = getAutomationConditionKey(rule);
          const { parsedAction, actionDetail } = parseActionRule(rule);

          return (
            <div
              key={rule.id}
              onClick={() => onSelectRuleForTest(rule)}
              className={`p-4.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col gap-3 bg-white dark:bg-slate-800/60 text-left ${
              isSelected ?
              'border-sky-500 ring-1 ring-sky-500/20 shadow-xs' :
              'border-slate-100 dark:border-slate-700/50 hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-xs'}`
              }>

                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${rule.active ? 'bg-sky-400 animate-pulse' : 'bg-slate-500'}`}></span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{rule.title}</h4>
                  </div>
                  
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                    type="button"
                    onClick={() => onToggleActive(rule.id)}
                    className={`p-1 rounded-lg transition-colors border-none bg-transparent cursor-pointer ${
                    rule.active ? 'text-sky-400 hover:bg-white/10' : 'text-slate-500 hover:bg-white/10'}`
                    }
                    title={rule.active ? "Devre Dışı Bırak" : "Etkinleştir"}>
                    
                      {rule.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                    </button>
                    
                    <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    className="text-slate-500 hover:text-red-400 p-1 hover:bg-rose-500/10 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                    title="Sil">
                    
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 items-center text-[10px] text-slate-500 dark:text-slate-400 bg-slate-50/55 dark:bg-slate-900/60 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/50 font-medium">
                  <span className="font-extrabold text-sky-600 dark:text-sky-400 text-[10px] uppercase tracking-wide">EĞER</span>
                  <span className="bg-white dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 px-2 py-0.5 rounded shadow-sm text-slate-800 dark:text-slate-200 flex items-center gap-1 font-semibold">
                    {getTriggerLabel(rule.trigger)}
                  </span>
                  <span className="font-extrabold text-sky-600 dark:text-sky-400 text-[10px] uppercase tracking-wide">VE</span>
                  <span className="bg-white dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 px-2 py-0.5 rounded shadow-sm text-slate-800 dark:text-slate-200 font-semibold">
                    {getConditionLabel(conditionVal, rule)}
                  </span>
                  <span className="font-extrabold text-sky-600 dark:text-sky-400 text-[10px] uppercase tracking-wide">O HALDE</span>
                  <span className="bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 px-2.5 py-1 rounded shadow-sm text-sky-700 dark:text-sky-300 font-bold flex items-center gap-1.5">
                    {getActionIcon(parsedAction, rule)}
                    <span>{getActionLabel(parsedAction, rule)}</span>
                    {actionDetail &&
                  <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono font-medium">({actionDetail})</span>
                  }
                  </span>
                </div>
              </div>);

        })
        }
      </div>
    </div>);

}
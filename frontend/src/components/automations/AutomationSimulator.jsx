import React from 'react';
import { Terminal, Play } from 'lucide-react';

export default function AutomationSimulator({
  selectedRuleForTest,
  selectedWorkItem,
  setSelectedWorkItem,
  projectTasks = [],
  triggerResult = 'Bekliyor',
  conditionResult = 'Bekliyor',
  actionResult = 'Bekliyor',
  executionStatus = 'Hazır',
  isSimulating,
  simulationLogs = [],
  consoleEndRef,
  onClearConsole,
  onRunSimulation
}) {
  const statusColor = (val) => {
    if (val.includes('✔')) return 'text-emerald-600 dark:text-emerald-400 font-medium';
    if (val.includes('✖')) return 'text-rose-600 dark:text-rose-400 font-medium';
    return 'text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="space-y-4 text-left lg:pl-6 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800/80">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Simülatör</h3>
        </div>
        {selectedRuleForTest && (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            {isSimulating ? 'Çalışıyor' : 'Hazır'}
          </span>
        )}
      </div>

      {!selectedRuleForTest ? (
        <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4">
          <Play size={20} className="text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Test için kural seçin</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Soldaki listeden bir kural seçerek adım adım simülasyon çalıştırabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 border border-slate-200/80 dark:border-slate-800 rounded-xl px-3.5 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Kural</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                {selectedRuleForTest.title}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400 shrink-0">Hedef Görev</span>
              <select
                disabled={isSimulating}
                value={selectedWorkItem ? selectedWorkItem.id : ''}
                onChange={(e) => {
                  const task = projectTasks.find((t) => t.id === e.target.value);
                  if (task) setSelectedWorkItem(task);
                }}
                className="bg-white dark:bg-[#11141c] border border-slate-200 dark:border-slate-800 py-1 px-2 rounded-md text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 max-w-[210px] truncate"
              >
                {projectTasks.length === 0 ? (
                  <option value="">Görev yok</option>
                ) : (
                  projectTasks.map((task) => (
                    <option key={task.id} value={task.id} className="dark:bg-slate-900">
                      {task.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-400">Tetikleyici</span>
              <span className={statusColor(triggerResult)}>{triggerResult}</span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-400">Koşul</span>
              <span className={statusColor(conditionResult)}>{conditionResult}</span>
            </div>
            <div className="py-2 flex items-center justify-between">
              <span className="text-slate-400">Eylem</span>
              <span className={statusColor(actionResult)}>{actionResult}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-400">Durum</span>
              <span className={`font-semibold ${statusColor(executionStatus)}`}>{executionStatus}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRunSimulation}
            disabled={isSimulating}
            className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer border-0"
          >
            <Play size={13} />
            <span>{isSimulating ? 'Yürütülüyor...' : 'Simülasyonu Başlat'}</span>
          </button>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-slate-400">Konsol</span>
              {simulationLogs.length > 0 && !isSimulating && (
                <button
                  type="button"
                  onClick={onClearConsole}
                  className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-transparent border-0 cursor-pointer"
                >
                  Temizle
                </button>
              )}
            </div>

            <div className="bg-slate-950 text-slate-200 font-mono text-[11px] p-3 rounded-lg border border-slate-800 h-44 overflow-y-auto">
              {simulationLogs.length === 0 ? (
                <div className="text-slate-500 h-full flex items-center justify-center text-center">
                  {'>'} Çıktıları görmek için simülasyonu başlatın.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {simulationLogs.map((log, idx) => (
                    <div key={idx} className="leading-relaxed">
                      <span className="text-slate-500 mr-1.5">[{log.time}]</span>
                      <span
                        className={
                          log.type === 'success'
                            ? 'text-emerald-400'
                            : log.type === 'warning'
                              ? 'text-rose-400'
                              : log.type === 'process'
                                ? 'text-sky-400'
                                : 'text-slate-300'
                        }
                      >
                        {log.message}
                      </span>
                    </div>
                  ))}
                  <div ref={consoleEndRef} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

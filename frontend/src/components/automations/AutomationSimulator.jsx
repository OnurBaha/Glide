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
  return (
    <div className="premium-card min-h-[480px] flex flex-col justify-between text-left">
      <div>
        
        <div className="flex items-center justify-between mb-4 border-b border-white/10 dark:border-slate-700/50 pb-3">
          <div className="flex items-center gap-2">
            <Terminal size={16} className="text-sky-400" />
            <h3 className="text-xs font-bold text-sky-400 tracking-wider uppercase">Tanılama Test Alanı</h3>
          </div>
          {selectedRuleForTest &&
          <span className="text-[9px] bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2 py-0.5 rounded-full font-medium animate-pulse">
              Simülatör Aktif
            </span>
          }
        </div>

        {!selectedRuleForTest ?
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <Play size={26} className="text-slate-400 mb-2" />
            <span className="text-[11px] font-bold text-slate-400">Test konsolu beklemede</span>
            <p className="text-[10px] text-slate-400 max-w-xs mt-1">
              Kural eylemlerini simüle etmek ve çıktıları satır satır izlemek için soldan bir kural seçin.
            </p>
          </div> :

        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3.5 bg-white/5 dark:bg-slate-800/40 p-4 rounded-2xl border border-white/10 dark:border-slate-700/50 text-left">
              
              <div className="flex justify-between items-center border-b border-white/10 dark:border-slate-700/50 pb-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Seçilen Kural</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-[200px]">{selectedRuleForTest.title}</span>
              </div>

              <div className="flex justify-between items-center border-b border-white/10 dark:border-slate-700/50 pb-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Seçilen Görev</span>
                <select
                disabled={isSimulating}
                value={selectedWorkItem ? selectedWorkItem.id : ''}
                onChange={(e) => {
                  const task = projectTasks.find((t) => t.id === e.target.value);
                  if (task) setSelectedWorkItem(task);
                }}
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-2 px-3 pr-8 rounded-xl text-xs text-slate-700 dark:text-slate-200 outline-none focus:border-sky-500 w-[240px] appearance-none truncate relative"
                style={{ backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 0.75rem center", backgroundSize: "1em" }}>
                
                  <option value="">Görev seçin</option>
                  {projectTasks.length === 0 ?
                <option value="">Görev bulunamadı</option> :

                projectTasks.map((task) =>
                <option key={task.id} value={task.id}>
                        {task.title}
                      </option>
                )
                }
                </select>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100/55 pb-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Tetikleyici Sonucu</span>
                <span className={`text-[11px] font-bold ${
              triggerResult.includes('✔') ? 'text-green-600' :
              triggerResult.includes('✖') ? 'text-rose-600' :
              'text-slate-500 font-light'}`
              }>{triggerResult}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100/55 pb-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Koşul Sonucu</span>
                <span className={`text-[11px] font-bold ${
              conditionResult.includes('✔') ? 'text-green-600' :
              conditionResult.includes('✖') ? 'text-rose-600' :
              'text-slate-500 font-light'}`
              }>{conditionResult}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100/55 pb-2">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Aksiyon Sonucu</span>
                <span className={`text-[11px] font-bold ${
              actionResult.includes('✔') ? 'text-green-600' :
              actionResult.includes('✖') ? 'text-rose-600' :
              'text-slate-500 font-light'}`
              }>{actionResult}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 tracking-wide uppercase">Yürütme Durumu</span>
                <span className={`text-xs font-extrabold ${
              executionStatus.includes('✔') ? 'text-green-600' :
              executionStatus.includes('✖') ? 'text-rose-600' :
              'text-brand-teal'}`
              }>{executionStatus}</span>
              </div>
            </div>

            <div className="relative">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wide">Konsol Çıktısı:</span>
                {simulationLogs.length > 0 && !isSimulating &&
              <button
                type="button"
                onClick={onClearConsole}
                className="text-[9px] text-slate-400 hover:text-slate-600 transition-colors cursor-pointer border-none bg-transparent">
                
                    Konsolu Temizle
                  </button>
              }
              </div>
              
              <div className="bg-slate-950 text-slate-100 font-mono text-[10px] p-4 rounded-xl border border-slate-950 shadow-inner h-48 overflow-y-auto relative no-scrollbar">
                
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></span>
                  <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                    {isSimulating ? 'Çalışıyor' : 'Hazır'}
                  </span>
                </div>

                {simulationLogs.length === 0 ?
              <div className="text-slate-600 italic h-full flex items-center justify-center font-mono">
                    {'>'} Simülasyonu başlatmak için bir hedef seçip aşağıdaki butona bakın.
                  </div> :

              <div className="flex flex-col gap-1.5 font-mono">
                    {simulationLogs.map((log, idx) =>
                <div key={idx} className="leading-relaxed text-[9.5px]">
                        <span className="text-slate-600 mr-1.5">[{log.time}]</span>
                        <span className={
                  log.type === 'success' ? 'text-green-400 font-semibold' :
                  log.type === 'warning' ? 'text-rose-400 font-semibold' :
                  log.type === 'process' ? 'text-cyan-400' :
                  'text-slate-300'
                  }>
                          {log.message}
                        </span>
                      </div>
                )}
                    <div ref={consoleEndRef} />
                  </div>
              }
              </div>
            </div>
          </div>
        }
      </div>

      {selectedRuleForTest &&
      <div className="mt-4 border-t border-slate-100 pt-4">
          <button
          type="button"
          onClick={onRunSimulation}
          disabled={isSimulating || !selectedWorkItem}
          className={`w-full py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border-none ${
          isSimulating || !selectedWorkItem ?
          'bg-slate-200 text-slate-500 cursor-not-allowed shadow-inner' :
          'bg-gradient-to-r from-brand-teal to-teal-400 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'}`
          }>
          
            {isSimulating ?
          <>
                <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-brand-teal rounded-full animate-spin"></span>
                <span>Otomasyon Yürütülüyor...</span>
              </> :

          <>
                <Play size={13} className="fill-current" />
                <span>Simülasyonu Başlat</span>
              </>
          }
          </button>
        </div>
      }
    </div>);

}
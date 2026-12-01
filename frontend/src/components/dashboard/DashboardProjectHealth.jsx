import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, ArrowRight, CheckCircle2 } from 'lucide-react';
import { exportToCSV } from '../../utils/exportUtils';

export default function DashboardProjectHealth({ projectsHealth = [], people = [] }) {
  const navigate = useNavigate();
  const [downloadNotification, setDownloadNotification] = useState(false);

  const list = projectsHealth || [];

  const handleExportCSV = () => {
    const headers = ['Proje Adı', 'Sağlık Durumu', 'İlerleme %', 'Sonraki Milestone', 'Ekip Üye Sayısı'];
    const rows = list.map((p) => [
      p.name,
      p.health || 'YOLUNDA',
      `${p.progress || 0}%`,
      p.milestone || 'Belirtilmemiş',
      p.members ? p.members.length : 0
    ]);

    const todayStr = new Date().toISOString().split('T')[0];
    exportToCSV(headers, rows, `Proje_Sagligi_Raporu_${todayStr}.csv`);

    setDownloadNotification(true);
    setTimeout(() => setDownloadNotification(false), 3000);
  };

  return (
    <section className="w-full text-left relative">
      {downloadNotification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium px-3.5 py-2.5 rounded-lg shadow-lg flex items-center gap-2">
          <CheckCircle2 size={15} className="text-emerald-400 dark:text-emerald-600" />
          <span>Proje sağlığı CSV olarak indirildi.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Proje Sağlığı</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Aktif projelerin ilerleme ve teslim durumu
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer bg-transparent"
          >
            <Download size={13} />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/raporlar')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer border-0 bg-transparent"
          >
            <span>Raporlar</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[11px] font-medium text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/80">
              <th className="py-2.5 pr-4 font-medium">Proje</th>
              <th className="py-2.5 px-3 font-medium">Ekip</th>
              <th className="py-2.5 px-3 font-medium">Durum</th>
              <th className="py-2.5 px-3 font-medium">İlerleme</th>
              <th className="py-2.5 pl-3 font-medium text-right">Hedef</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  Henüz proje bulunmuyor.
                </td>
              </tr>
            ) : (
              list.map((proj) => {
                const projectMembers = people.filter((p) => proj.members?.includes(p.id));
                const isCritical = proj.health === 'Kritik' || proj.health === 'RİSKLİ';
                const isWatch = proj.health === 'Riskli' || proj.health === 'İNCELEMEDE';

                return (
                  <tr
                    key={proj.id}
                    onClick={() => navigate(`/projeler/${proj.id}`)}
                    className="group hover:bg-slate-50/90 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: proj.color || '#6366f1' }}
                        />
                        <span className="text-[13px] font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate max-w-[180px]">
                          {proj.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex -space-x-1.5">
                        {projectMembers.length > 0 ? (
                          projectMembers.slice(0, 3).map((m) => (
                            <img
                              key={m.id}
                              src={m.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                              alt={m.name}
                              title={m.name}
                              className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-[#0b0d12]"
                            />
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400">-</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isCritical ? 'bg-rose-500' : isWatch ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        {proj.health || 'Yolunda'}
                      </span>
                    </td>

                    <td className="py-3 px-3 min-w-[130px]">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${proj.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums w-8 text-right">
                          %{proj.progress || 0}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {proj.milestone || 'Belirtilmedi'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

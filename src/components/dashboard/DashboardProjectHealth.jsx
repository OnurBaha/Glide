import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, FileText, CheckCircle2, MoreHorizontal } from 'lucide-react';

export default function DashboardProjectHealth({ projects = [], projectsHealth = [], people = [] }) {
  const navigate = useNavigate();
  const [downloadNotification, setDownloadNotification] = useState(false);

  const defaultProjects = [
    {
      id: '1',
      name: 'Project Alpha',
      color: '#6366f1',
      health: 'YOLUNDA',
      healthBg: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
      progress: 68,
      milestone: 'Beta Lansman • 24 Ekim',
      members: ['p1', 'p2']
    },
    {
      id: '2',
      name: 'Kinetic Core',
      color: '#8b5cf6',
      health: 'RİSKLİ',
      healthBg: 'bg-rose-500/10 text-rose-600 border-rose-200',
      progress: 92,
      milestone: 'API Entegrasyonu • 12 Kasım',
      members: ['p3']
    },
    {
      id: '3',
      name: 'Nebula UI',
      color: '#4f46e5',
      health: 'İNCELEMEDE',
      healthBg: 'bg-sky-500/10 text-sky-600 border-sky-200',
      progress: 25,
      milestone: 'Tasarım Onayı • Bugün',
      members: ['p1', 'p4']
    }
  ];

  const list = projectsHealth.length > 0 ? projectsHealth : defaultProjects;

  const handleExportCSV = () => {
    const listToExport = list;
    const headers = ['Proje Adı', 'Sağlık Durumu', 'İlerleme %', 'Sonraki Milestone', 'Ekip Üye Sayısı'];
    const rows = listToExport.map(p => [
      p.name,
      p.health || 'YOLUNDA',
      `${p.progress || 0}%`,
      p.milestone || 'Belirtilmemiş',
      p.members ? p.members.length : 0
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    const todayStr = new Date().toISOString().split('T')[0];
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Proje_Sagligi_Raporu_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadNotification(true);
    setTimeout(() => setDownloadNotification(false), 3500);
  };

  const handleFullReport = () => {
    navigate('/raporlar');
  };

  return (
    <div className="world-card w-full text-left relative">
      {/* Toast Notification */}
      {downloadNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white text-xs font-black px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce border border-emerald-400/40">
          <CheckCircle2 size={18} />
          <span>Proje sağlığı raporu CSV dosyası olarak indirildi!</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Proje Sağlığı</h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Aktif çalışma kollarında canlı performans analizi</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-extrabold text-xs cursor-pointer border border-slate-200/80 dark:border-slate-700 transition-all flex items-center gap-1.5 active:scale-95 shadow-2xs hover:scale-[1.02]"
          >
            <Download size={14} className="text-indigo-600 dark:text-indigo-400" />
            <span>Veriyi Dışa Aktar</span>
          </button>
          <button
            type="button"
            onClick={handleFullReport}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs cursor-pointer border-none shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 hover:scale-105 active:scale-95"
          >
            <FileText size={14} />
            <span>Tam Rapor</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[10px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800">
              <th className="pb-3 pr-4">PROJE ADI</th>
              <th className="pb-3 px-4">LİDER / EKİP</th>
              <th className="pb-3 px-4">SAĞLIK DURUMU</th>
              <th className="pb-3 px-4">İLERLEME</th>
              <th className="pb-3 px-4">SONRAKİ MİLESTONE</th>
              <th className="pb-3 pl-4 text-right">EYLEMLER</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((proj) => {
              const projectMembers = people.filter(p => proj.members?.includes(p.id));

              return (
                <tr 
                  key={proj.id} 
                  className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                  onClick={() => navigate(`/projeler/${proj.id}`)}
                >
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shadow-sm shrink-0" style={{ backgroundColor: proj.color || '#6366f1' }}>
                        {proj.name[0]}
                      </div>
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate max-w-[150px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {proj.name}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="flex -space-x-2">
                      {projectMembers.length > 0 ? (
                        projectMembers.slice(0, 3).map(m => (
                          <img key={m.id} src={m.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-white dark:ring-slate-900" />
                        ))
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 ring-2 ring-white dark:ring-slate-900 flex items-center justify-center text-[9px] font-bold text-slate-600 dark:text-slate-300">
                          EK
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <span className={`text-[9px] font-black px-2.5 py-1 rounded-full border ${
                      proj.health === 'Kritik' || proj.health === 'RİSKLİ' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50' :
                      proj.health === 'Riskli' || proj.health === 'İNCELEMEDE' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-900/50' :
                      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                    }`}>
                      {proj.health || 'YOLUNDA'}
                    </span>
                  </td>

                  <td className="py-4 px-4 min-w-[140px]">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${proj.progress || 60}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">%{proj.progress || 60}</span>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {proj.milestone || 'Beta Launch • Oct 24'}
                  </td>

                  <td className="py-4 pl-4 text-right">
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/projeler/${proj.id}`);
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border-none bg-transparent cursor-pointer transition-colors"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

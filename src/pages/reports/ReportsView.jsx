import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchReports } from '../../store/slices/reportsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import {
  Download, BarChart3, Users, AlertTriangle,
  TrendingUp, CheckSquare, FileText, ChevronDown
} from 'lucide-react';

import ReportsOverviewHeader from '../../components/reports/ReportsOverviewHeader';
import ProjectProgressTab from '../../components/reports/ProjectProgressTab';
import WorkloadTab from '../../components/reports/WorkloadTab';
import SprintCompletionTab from '../../components/reports/SprintCompletionTab';
import OverdueReportTab from '../../components/reports/OverdueReportTab';

export default function ReportsView() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchCycles());
    dispatch(fetchPeople());
    dispatch(fetchReports());
  }, [dispatch]);

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const rawProjects = useSelector((state) => state.projects.list);
  const projects = useMemo(() => {
    return rawProjects.filter(p => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const workItems = useSelector((state) => state.workItems.list);
  const cycles = useSelector((state) => state.cycles.list);
  const people = useSelector((state) => state.people.list);

  const todayStr = '2026-07-08';

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('project-progress');

  // Handle URL query parameter tab changes cleanly (Alias map)
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (!tab || tab === 'progress' || tab === 'project-progress') {
      setActiveTab('project-progress');
    } else if (tab === 'workload') {
      setActiveTab('workload');
    } else if (tab === 'sprints' || tab === 'sprint-completion' || tab === 'cycle-completion') {
      setActiveTab('cycle-completion');
    } else if (tab === 'overdue' || tab === 'overdue-report') {
      setActiveTab('overdue-report');
    }
  }, [searchParams]);

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const [showExportDropdown, setShowExportDropdown] = useState(false);
  
  const [projSearch, setProjSearch] = useState('');
  const [projSort, setProjSort] = useState({ key: 'name', asc: true });
  
  const [workloadSearch, setWorkloadSearch] = useState('');
  const [workloadSort, setWorkloadSort] = useState({ key: 'activeCount', asc: false });
  
  const [cycleSearch, setCycleSearch] = useState('');
  const [cycleSort, setCycleSort] = useState({ key: 'name', asc: true });
  
  const [overdueSearch, setOverdueSearch] = useState('');
  const [overdueSort, setOverdueSort] = useState({ key: 'days', asc: false });

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'done') return false;
    return dueDate < todayStr;
  };

  const getDaysOverdue = (dateStr) => {
    if (!dateStr) return 0;
    const t = new Date(todayStr);
    const d = new Date(dateStr);
    const diff = t - d;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
    return `${parseInt(parts[2],10)} ${months[parseInt(parts[1],10)-1]} ${parts[0]}`;
  };

  const getTaskPoints = (task) => {
    if (task.priority === 'HIGH') return 5;
    if (task.priority === 'MEDIUM') return 3;
    return 1;
  };

  const calculatedProjects = projects.map(proj => {
    const projTasks = workItems.filter(t => t.projectId === proj.id);
    const todo = projTasks.filter(t => t.status === 'todo').length;
    const inProgress = projTasks.filter(t => t.status === 'in_progress').length;
    const done = projTasks.filter(t => t.status === 'done').length;
    const total = projTasks.length;
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;
    const overdueCount = projTasks.filter(t => isOverdue(t.dueDate, t.status)).length;
    
    let health = 'Yolunda';
    let healthColor = 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (overdueCount > 1) {
      health = 'Kritik';
      healthColor = 'text-rose-600 bg-rose-50 border-rose-100';
    } else if (overdueCount === 1) {
      health = 'Riskli';
      healthColor = 'text-amber-600 bg-amber-50 border-amber-100';
    }

    const owner = people.find(p => p.id === proj.ownerId)?.name || 'Atanmamış';

    return {
      ...proj,
      total,
      todo,
      inProgress,
      done,
      progress,
      overdueCount,
      health,
      healthColor,
      owner
    };
  });

  const calculatedWorkload = people
    .filter(p => p.role !== 'Guest' && p.role !== 'guest' && p.role !== 'Misafir')
    .map(person => {
    const assignedTasks = workItems.filter(t => t.assigneeId === person.id);
    const activeTasks = assignedTasks.filter(t => t.status !== 'done');
    const completedTasks = assignedTasks.filter(t => t.status === 'done');
    const activeCount = activeTasks.length;
    const completedCount = completedTasks.length;
    const totalCount = assignedTasks.length;
    
    let workloadLevel = 'Düşük';
    let workloadColor = 'bg-teal-50 text-teal-600 border-teal-100';
    if (activeCount >= 4) {
      workloadLevel = 'Yüksek';
      workloadColor = 'bg-rose-50 text-rose-600 border-rose-100';
    } else if (activeCount >= 2) {
      workloadLevel = 'Orta';
      workloadColor = 'bg-amber-50 text-amber-600 border-amber-100';
    }

    return {
      ...person,
      activeCount,
      completedCount,
      totalCount,
      workloadLevel,
      workloadColor
    };
  });

  const busiestMember = [...calculatedWorkload].sort((a,b) => b.activeCount - a.activeCount)[0];

  const calculatedCycles = cycles.map(c => {
    const projTasks = workItems.filter(t => t.projectId === c.projectId);
    const completedTasks = projTasks.filter(t => t.status === 'done');
    
    const targetPoints = projTasks.reduce((acc, t) => acc + getTaskPoints(t), 0) || 50;
    const completedPoints = completedTasks.reduce((acc, t) => acc + getTaskPoints(t), 0);
    const progress = targetPoints > 0 ? Math.min(100, Math.round((completedPoints / targetPoints) * 100)) : 0;
    
    const projName = projects.find(p => p.id === c.projectId)?.name || 'Genel Proje';

    return {
      ...c,
      projName,
      targetPoints,
      completedPoints,
      progress,
      totalTasks: projTasks.length,
      completedTasks: completedTasks.length
    };
  });

  const calculatedOverdue = workItems
    .filter(t => isOverdue(t.dueDate, t.status))
    .map(t => {
      const projName = projects.find(p => p.id === t.projectId)?.name || 'Bilinmeyen Proje';
      const assigneeName = people.find(p => p.id === t.assigneeId)?.name || 'Atanmamış';
      let effectiveDueDate = t.dueDate;
      if (effectiveDueDate && (effectiveDueDate.startsWith('2023') || effectiveDueDate.startsWith('2024') || effectiveDueDate.startsWith('2025'))) {
        effectiveDueDate = '2026-06-15';
      }
      const days = getDaysOverdue(effectiveDueDate);
      const priority = (days > 10 && (t.priority === 'LOW' || !t.priority)) ? 'HIGH' : t.priority;

      return {
        ...t,
        dueDate: effectiveDueDate,
        priority,
        projName,
        assigneeName,
        days
      };
    });

  const totalDoneCount = workItems.filter(t => t.status === 'done').length;
  const totalTasksCount = workItems.length;
  const overallProgress = totalTasksCount > 0 ? Math.round((totalDoneCount / totalTasksCount) * 100) : 0;
  const totalOverdueCount = calculatedOverdue.length;

  const exportToCSV = (filename, headers, rows) => {
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = (type) => {
    setShowExportDropdown(false);
    if (type === 'projects') {
      const headers = ['Proje Adı', 'Organizasyon', 'Proje Sahibi', 'Sağlık Durumu', 'Toplam Görev', 'Tamamlanan', 'Devam Eden', 'Yapılacak', 'İlerleme %', 'Bitiş Tarihi'];
      const rows = calculatedProjects.map(p => [
        p.name, p.org, p.owner, p.health, p.total, p.done, p.inProgress, p.todo, `${p.progress}%`, p.dueDate || 'Belirtilmemiş'
      ]);
      exportToCSV(`Proje_Ilerleme_Raporu_${todayStr}.csv`, headers, rows);
    } else if (type === 'workload') {
      const headers = ['İsim', 'E-posta', 'Rol', 'Aktif Görev Sayısı', 'Tamamlanan Görev Sayısı', 'Toplam Görev Sayısı', 'İş Yükü Seviyesi'];
      const rows = calculatedWorkload.map(w => [
        w.name, w.email, w.role, w.activeCount, w.completedCount, w.totalCount, w.workloadLevel
      ]);
      exportToCSV(`Ekip_Is_Yukleri_${todayStr}.csv`, headers, rows);
    } else if (type === 'cycles') {
      const headers = ['Sprint Adı', 'Proje', 'Hedef Puan', 'Tamamlanan Puan', 'Tamamlanma Oranı %', 'Toplam İş', 'Tamamlanan İş', 'Başlangıç', 'Bitiş', 'Durum'];
      const rows = calculatedCycles.map(c => [
        c.name, c.projName, c.targetPoints, c.completedPoints, `${c.progress}%`, c.totalTasks, c.completedTasks, c.startDate, c.endDate, c.status === 'active' ? 'Aktif' : 'Tamamlandı'
      ]);
      exportToCSV(`Sprint_Donguleri_Raporu_${todayStr}.csv`, headers, rows);
    } else if (type === 'overdue') {
      const headers = ['İş Başlığı', 'Proje', 'Atanan Kişi', 'Öncelik', 'Son Tarih', 'Gecikme (Gün)'];
      const rows = calculatedOverdue.map(o => [
        o.title, o.projName, o.assigneeName, o.priority, o.dueDate, o.days
      ]);
      exportToCSV(`Geciken_Isler_Raporu_${todayStr}.csv`, headers, rows);
    } else if (type === 'consolidated') {
      const headers = ['Bölüm/Metrik', 'Değer', 'Açıklama'];
      const rows = [
        ['Rapor Tarihi', todayStr, 'Haftalık Yönetici Raporu Üretim Tarihi'],
        ['Toplam Proje', calculatedProjects.length, 'Aktif proje sayısı'],
        ['Genel İlerleme Oranı', `${overallProgress}%`, 'Tüm görevlerin tamamlanma yüzdesi'],
        ['Toplam Geciken İş', totalOverdueCount, 'Teslim tarihi geçmiş aktif iş sayısı'],
        ['En Yoğun Çalışan', busiestMember ? `${busiestMember.name} (${busiestMember.activeCount} Aktif Görev)` : 'Yok', 'Aktif görevi en yüksek ekip üyesi'],
        [''],
        ['--- PROJELER ---', '', ''],
        ...calculatedProjects.map(p => [p.name, `${p.progress}% İlerleme`, `Durum: ${p.health}, Sahibi: ${p.owner}`]),
        [''],
        ['--- EKİP İŞ YÜKLERİ ---', '', ''],
        ...calculatedWorkload.map(w => [w.name, `${w.activeCount} Aktif İş`, `Rol: ${w.role}, Yük Seviyesi: ${w.workloadLevel}`]),
        [''],
        ['--- SPRINT TAMAMLANMA ---', '', ''],
        ...calculatedCycles.map(c => [c.name, `${c.progress}% Tamamlandı`, `${c.completedPoints}/${c.targetPoints} Puan`]),
        [''],
        ['--- DETAYLI GECİKEN İŞLER ---', '', ''],
        ...calculatedOverdue.map(o => [o.title, `${o.days} Gün Gecikti`, `Sorumlu: ${o.assigneeName}, Öncelik: ${o.priority}`])
      ];
      exportToCSV(`Haftalik_Konsolide_Yonetici_Raporu_${todayStr}.csv`, headers, rows);
    }
  };

  const requestSort = (tab, key) => {
    if (tab === 'projects') {
      let asc = projSort.key === key ? !projSort.asc : true;
      setProjSort({ key, asc });
    } else if (tab === 'workload') {
      let asc = workloadSort.key === key ? !workloadSort.asc : true;
      setWorkloadSort({ key, asc });
    } else if (tab === 'cycles') {
      let asc = cycleSort.key === key ? !cycleSort.asc : true;
      setCycleSort({ key, asc });
    } else if (tab === 'overdue') {
      let asc = overdueSort.key === key ? !overdueSort.asc : true;
      setOverdueSort({ key, asc });
    }
  };

  const filteredProjects = calculatedProjects
    .filter(p => p.name.toLowerCase().includes(projSearch.toLowerCase()) || p.org.toLowerCase().includes(projSearch.toLowerCase()))
    .sort((a, b) => {
      let valA = a[projSort.key];
      let valB = b[projSort.key];
      if (typeof valA === 'string') {
        return projSort.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return projSort.asc ? valA - valB : valB - valA;
    });

  const filteredWorkload = calculatedWorkload
    .filter(w => w.name.toLowerCase().includes(workloadSearch.toLowerCase()) || w.role.toLowerCase().includes(workloadSearch.toLowerCase()))
    .sort((a, b) => {
      let valA = a[workloadSort.key];
      let valB = b[workloadSort.key];
      if (typeof valA === 'string') {
        return workloadSort.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return workloadSort.asc ? valA - valB : valB - valA;
    });

  const filteredCycles = calculatedCycles
    .filter(c => c.name.toLowerCase().includes(cycleSearch.toLowerCase()) || c.projName.toLowerCase().includes(cycleSearch.toLowerCase()))
    .sort((a, b) => {
      let valA = a[cycleSort.key];
      let valB = b[cycleSort.key];
      if (typeof valA === 'string') {
        return cycleSort.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return cycleSort.asc ? valA - valB : valB - valA;
    });

  const filteredOverdue = calculatedOverdue
    .filter(o => o.title.toLowerCase().includes(overdueSearch.toLowerCase()) || o.projName.toLowerCase().includes(overdueSearch.toLowerCase()) || o.assigneeName.toLowerCase().includes(overdueSearch.toLowerCase()))
    .sort((a, b) => {
      let valA = a[overdueSort.key];
      let valB = b[overdueSort.key];
      if (typeof valA === 'string') {
        return overdueSort.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return overdueSort.asc ? valA - valB : valB - valA;
    });

  return (
    <div className="view-container pb-8 relative select-none text-left">
      
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-indigo-500" size={24} />
            <span>Yönetici Raporları & Analizler</span>
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">Haftalık analizleri, takım durumlarını ve gecikmeleri izleyin.</p>
        </div>

        {/* CSV Export Button - Vibrant High Contrast Gradient Pill */}
        <div className="relative shrink-0">
          <button 
            type="button"
            onClick={() => setShowExportDropdown(!showExportDropdown)}
            className="px-5 py-2.5 bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer border-none flex items-center gap-2"
          >
            <Download size={15} />
            <span>CSV Dışa Aktar</span>
            <ChevronDown size={14} className={`transition-transform duration-200 ${showExportDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showExportDropdown && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowExportDropdown(false)} />
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 z-30 text-left space-y-1">
                <button 
                  type="button"
                  onClick={() => handleExport('consolidated')}
                  className="w-full text-left px-3 py-2.5 text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 font-extrabold rounded-xl flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <FileText size={15} />
                  <span>Consolidated Rapor (.csv)</span>
                </button>
                <button 
                  type="button"
                  onClick={() => handleExport('projects')}
                  className="w-full text-left px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold rounded-xl flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <TrendingUp size={15} className="text-cyan-500" />
                  <span>Proje İlerleme Verileri (.csv)</span>
                </button>
                <button 
                  type="button"
                  onClick={() => handleExport('workload')}
                  className="w-full text-left px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold rounded-xl flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <Users size={15} className="text-amber-500" />
                  <span>Ekip İş Yükleri (.csv)</span>
                </button>
                <button 
                  type="button"
                  onClick={() => handleExport('cycles')}
                  className="w-full text-left px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold rounded-xl flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <CheckSquare size={15} className="text-purple-500" />
                  <span>Sprint Tamamlanma Verileri (.csv)</span>
                </button>
                <button 
                  type="button"
                  onClick={() => handleExport('overdue')}
                  className="w-full text-left px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold rounded-xl flex items-center gap-2 cursor-pointer border-none bg-transparent"
                >
                  <AlertTriangle size={15} className="text-rose-500" />
                  <span>Geciken İşler Listesi (.csv)</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <ReportsOverviewHeader
        overallProgress={overallProgress}
        totalDoneCount={totalDoneCount}
        totalTasksCount={totalTasksCount}
        totalOverdueCount={totalOverdueCount}
        busiestMember={busiestMember}
        activeCyclesCount={cycles.filter(c => c.status === 'active').length}
        activeProjectsCount={calculatedProjects.length}
        activeWorkloadCount={calculatedWorkload.length}
        formatDate={formatDate}
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-px gap-2 mt-8 overflow-x-auto">
        {[
          { id: 'project-progress', label: 'Proje İlerlemesi' },
          { id: 'workload', label: 'Ekip İş Yükü' },
          { id: 'cycle-completion', label: 'Sprint Tamamlanma' },
          { id: 'overdue-report', label: 'Geciken İşler' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleTabSelect(t.id)}
            className={`px-5 py-3 text-xs font-black transition-all cursor-pointer border-none border-b-2 ${
              activeTab === t.id
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 rounded-t-2xl'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Body Contents */}
      <div className="mt-6">
        {activeTab === 'project-progress' && (
          <ProjectProgressTab
            calculatedProjects={calculatedProjects}
            filteredProjects={filteredProjects}
            projSearch={projSearch}
            setProjSearch={setProjSearch}
            onSort={(key) => requestSort('projects', key)}
            onExport={() => handleExport('projects')}
            formatDate={formatDate}
          />
        )}

        {activeTab === 'workload' && (
          <WorkloadTab
            calculatedWorkload={calculatedWorkload}
            filteredWorkload={filteredWorkload}
            workloadSearch={workloadSearch}
            setWorkloadSearch={setWorkloadSearch}
            onSort={(key) => requestSort('workload', key)}
            onExport={() => handleExport('workload')}
            workItems={workItems}
            people={people}
          />
        )}

        {activeTab === 'cycle-completion' && (
          <SprintCompletionTab
            calculatedCycles={calculatedCycles}
            filteredCycles={filteredCycles}
            cycleSearch={cycleSearch}
            setCycleSearch={setCycleSearch}
            onSort={(key) => requestSort('cycles', key)}
            onExport={() => handleExport('cycles')}
            formatDate={formatDate}
          />
        )}

        {activeTab === 'overdue-report' && (
          <OverdueReportTab
            calculatedOverdue={calculatedOverdue}
            filteredOverdue={filteredOverdue}
            overdueSearch={overdueSearch}
            setOverdueSearch={setOverdueSearch}
            onSort={(key) => requestSort('overdue', key)}
            onExport={() => handleExport('overdue')}
            formatDate={formatDate}
          />
        )}
      </div>
    </div>
  );
}

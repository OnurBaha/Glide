import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchReports } from '../../store/slices/reportsSlice';
import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { Download, BarChart3, Users, AlertTriangle, TrendingUp, CheckSquare } from 'lucide-react';
import ReportsOverviewHeader from '../../components/reports/ReportsOverviewHeader';
import ProjectProgressTab from '../../components/reports/ProjectProgressTab';
import WorkloadTab from '../../components/reports/WorkloadTab';
import SprintCompletionTab from '../../components/reports/SprintCompletionTab';
import OverdueReportTab from '../../components/reports/OverdueReportTab';
import { useReportAnalytics } from '../../hooks/useReportAnalytics';

export default function ReportsView() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const rawProjects = useSelector((state) => state.projects.list);
  const workItems = useSelector((state) => state.workItems.list);
  const cycles = useSelector((state) => state.cycles.list);
  const people = useSelector((state) => state.people.list);

  const projects = useMemo(() => {
    return rawProjects.filter((p) => {
      if (activeRole === 'Admin') return true;
      return p.members?.includes(currentUser?.id) || p.ownerId === currentUser?.id;
    });
  }, [rawProjects, activeRole, currentUser]);

  const { overallStats, memberWorkload } = useReportAnalytics(projects, workItems, people, cycles);
  const [activeTab, setActiveTab] = useState('project-progress');

  useEffect(() => {
    dispatch(fetchReports());
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchCycles());
    dispatch(fetchPeople());
  }, [dispatch]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (!tab || tab === 'progress' || tab === 'project-progress') {
      setActiveTab('project-progress');
    } else if (tab === 'workload') {
      setActiveTab('workload');
    } else if (tab === 'sprints' || tab === 'sprint-completion' || tab === 'cycle-completion') {
      setActiveTab('cycle-completion');
    } else if (tab === 'overdue' || tab === 'overdue-report') {
      setActiveTab('overdue');
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const handleExportCSV = () => {
    const csvRows = [
      ['Proje Adı', 'Durum', 'Toplam Görev', 'Tamamlanan', 'İlerleme (%)'],
      ...projects.map((p) => {
        const pTasks = workItems.filter((t) => t.projectId === p.id);
        const done = pTasks.filter((t) => t.status === 'done').length;
        const rate = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : 0;
        return [p.name, p.status, pTasks.length, done, `${rate}%`];
      })
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `glide_rapor_ozeti_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Analiz & Raporlar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Çalışma alanındaki performans verilerini, sprint burndown grafiklerini ve ekip yükünü inceleyin.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          Raporu CSV İndir
        </button>
      </div>

      {/* Analytics Overview Cards */}
      <ReportsOverviewHeader stats={overallStats} />

      {/* Report Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        {[
          { id: 'project-progress', label: 'Proje İlerlemesi', icon: BarChart3 },
          { id: 'workload', label: 'Ekip İş Yükü', icon: Users },
          { id: 'cycle-completion', label: 'Sprint & Burndown', icon: TrendingUp },
          { id: 'overdue', label: 'Geciken Görevler', icon: AlertTriangle }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-2 pb-3 text-xs font-bold border-b-2 transition-all ${
                isActive
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'project-progress' && (
          <ProjectProgressTab projects={projects} workItems={workItems} />
        )}
        {activeTab === 'workload' && (
          <WorkloadTab memberWorkload={memberWorkload} />
        )}
        {activeTab === 'cycle-completion' && (
          <SprintCompletionTab cycles={cycles} workItems={workItems} projects={projects} />
        )}
        {activeTab === 'overdue' && (
          <OverdueReportTab workItems={workItems} projects={projects} people={people} />
        )}
      </div>
    </div>
  );
}
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import DashboardStatsCards from '../../components/dashboard/DashboardStatsCards';
import DashboardAiAssistant from '../../components/dashboard/DashboardAiAssistant';
import DashboardTaskList from '../../components/dashboard/DashboardTaskList';
import DashboardActiveCycle from '../../components/dashboard/DashboardActiveCycle';
import DashboardProjectHealth from '../../components/dashboard/DashboardProjectHealth';
import DashboardMemberWorkload from '../../components/dashboard/DashboardMemberWorkload';
import DashboardRecentUpdates from '../../components/dashboard/DashboardRecentUpdates';

import {
  calculateKPIs,
  calculateProjectsHealth,
  calculateMemberWorkloads,
  buildRecentUpdates,
  filterWorkItemsByRole
} from '../../utils/dashboardUtils';

export default function DashboardView() {
  const navigate = useNavigate();
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const projects = useSelector((state) => state.projects?.list) || [];
  const workItems = useSelector((state) => state.workItems?.list) || [];
  const cycles = useSelector((state) => state.cycles?.list) || [];
  const people = useSelector((state) => state.people?.list) || [];

  const projectWorkItems = useMemo(() => {
    return filterWorkItemsByRole(workItems, activeRole, currentUser, projects);
  }, [workItems, activeRole, currentUser, projects]);

  const activeCycles = useMemo(() => {
    return cycles.filter((c) => c.status === 'active');
  }, [cycles]);

  const {
    activeProjectsCount,
    openWorkItemsCount,
    overdueCount,
    activeCycleCompletion
  } = useMemo(() => {
    return calculateKPIs(projects, projectWorkItems, activeCycles);
  }, [projects, projectWorkItems, activeCycles]);

  const projectsHealth = useMemo(() => {
    return calculateProjectsHealth(projects, projectWorkItems);
  }, [projects, projectWorkItems]);

  const memberWorkloads = useMemo(() => {
    return calculateMemberWorkloads(people, projectWorkItems);
  }, [people, projectWorkItems]);

  const recentUpdates = useMemo(() => {
    return buildRecentUpdates(projectWorkItems, people, projects);
  }, [projectWorkItems, people, projects]);

  const handleTriggerAiReport = () => {
    navigate('/yapay-zeka');
  };

  const firstName = (currentUser?.name || 'Kullanıcı').split(' ')[0];

  return (
    <div className="space-y-8 text-left">
      {/* Clean Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Tekrar hoş geldin, {firstName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {activeProjectsCount} aktif proje, {openWorkItemsCount} açık görev
            {overdueCount > 0 ? ` ve ${overdueCount} gecikmiş öğe bulunuyor.` : ' — tüm işler yolunda.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/is-ogeleri?create=true')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer border-0 self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>Yeni Görev</span>
        </button>
      </div>

      {/* Horizontal KPI Strip */}
      <DashboardStatsCards
        activeProjectsCount={activeProjectsCount}
        openWorkItemsCount={openWorkItemsCount}
        overdueCount={overdueCount}
        activeCycleCompletion={activeCycleCompletion}
      />

      {/* Subtle AI Assistant Strip */}
      <DashboardAiAssistant
        onTriggerAiReport={handleTriggerAiReport}
        overdueCount={overdueCount}
        activeCycleName={activeCycles[0]?.name}
      />

      {/* Main Breathable Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 space-y-10 min-w-0">
          <DashboardTaskList tasks={projectWorkItems} />
          <DashboardProjectHealth projectsHealth={projectsHealth} people={people} />
        </div>

        <div className="lg:col-span-5 space-y-10 lg:pl-8 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800/80 min-w-0">
          <DashboardActiveCycle activeCycles={activeCycles} workItems={projectWorkItems} />
          <DashboardMemberWorkload memberWorkloads={memberWorkloads} />
          <DashboardRecentUpdates recentUpdates={recentUpdates} />
        </div>
      </div>
    </div>
  );
}

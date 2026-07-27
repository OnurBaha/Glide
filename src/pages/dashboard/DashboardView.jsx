import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import DashboardStatsCards from '../../components/dashboard/DashboardStatsCards';
import DashboardAiAssistant from '../../components/dashboard/DashboardAiAssistant';
import DashboardTaskList from '../../components/dashboard/DashboardTaskList';
import DashboardActiveCycle from '../../components/dashboard/DashboardActiveCycle';
import DashboardProjectHealth from '../../components/dashboard/DashboardProjectHealth';
import DashboardMemberWorkload from '../../components/dashboard/DashboardMemberWorkload';
import DashboardRecentUpdates from '../../components/dashboard/DashboardRecentUpdates';

import { fetchProjects } from '../../store/slices/projectsSlice';
import { fetchWorkItems } from '../../store/slices/workItemsSlice';
import { fetchCycles } from '../../store/slices/cyclesSlice';
import { fetchPeople } from '../../store/slices/peopleSlice';
import { fetchRequests } from '../../store/slices/requestsSlice';

import {
  calculateKPIs,
  calculateProjectsHealth,
  calculateMemberWorkloads,
  buildRecentUpdates,
  filterWorkItemsByRole
} from '../../utils/dashboardUtils';

export default function DashboardView() {
  const dispatch = useDispatch();
  const activeRole = useSelector((state) => state.auth.activeRole);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const projects = useSelector((state) => state.projects?.list) || [];
  const workItems = useSelector((state) => state.workItems?.list) || [];
  const cycles = useSelector((state) => state.cycles?.list) || [];
  const people = useSelector((state) => state.people?.list) || [];
  const requests = useSelector((state) => state.requests?.list) || [];

  const [showAiChat, setShowAiChat] = useState(false);
  const [aiReportType, setAiReportType] = useState('full');

  // Fetch all live workspace data on Dashboard Mount
  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchWorkItems());
    dispatch(fetchCycles());
    dispatch(fetchPeople());
    dispatch(fetchRequests());
  }, [dispatch]);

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

  const handleTriggerAiReport = (reportType = 'full') => {
    setAiReportType(reportType);
    setShowAiChat(true);
  };

  return (
    <div className="glide-dashboard-container">
      {/* 1. Executive Header & Subtitle */}
      <div>
        <h1 className="glide-title">
          Hoş Geldiniz, {currentUser?.name || 'Onur Baha Koç'} <span className="text-2xl animate-bounce">👋</span>
        </h1>
        <p className="glide-subtitle">
          Çalışma alanınız sağlıklı. Tüm {activeProjectsCount || 3} aktif proje yolunda ve ekibinizin sprint hızı bu hafta %12 arttı.
        </p>
      </div>

      {/* 2. Top Metric Row (Projects, Total Tasks, Critical, Success Rate) */}
      <DashboardStatsCards 
        activeProjectsCount={activeProjectsCount}
        openWorkItemsCount={openWorkItemsCount}
        overdueCount={overdueCount}
        activeCycleCompletion={activeCycleCompletion}
      />

      {/* 3. Glide AI Workspace Analysis Banner (Gradient Purple/Indigo) */}
      <DashboardAiAssistant onTriggerAiReport={handleTriggerAiReport} />

      {/* 4. Main 3-Column Core Grid (My Tasks, Active Sprint Circular Ring, Pulse Activity Feed) */}
      <div className="glide-dashboard-grid">
        <DashboardTaskList tasks={projectWorkItems} />
        <DashboardActiveCycle activeCycles={activeCycles} workItems={projectWorkItems} />
        <DashboardRecentUpdates recentUpdates={recentUpdates} />
      </div>

      {/* 5. Project Health Live Table */}
      <DashboardProjectHealth projects={projects} projectsHealth={projectsHealth} people={people} />

      {/* 6. Team Resource Allocation */}
      <DashboardMemberWorkload people={people} memberWorkloads={memberWorkloads} />
    </div>
  );
}

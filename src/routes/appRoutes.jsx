import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleRoute from '../components/layout/RoleRoute';
import { Roles } from '../constants/roles';

// Lazy loaded page components
const DashboardView = lazy(() => import('../pages/dashboard/DashboardView'));
const ProjectsView = lazy(() => import('../pages/projects/ProjectsView'));
const ProjectDetailView = lazy(() => import('../pages/projects/ProjectDetailView'));
const ReportsView = lazy(() => import('../pages/reports/ReportsView'));
const WorkItemsView = lazy(() => import('../pages/workitems/WorkItemsView'));
const CyclesView = lazy(() => import('../pages/cycles/CyclesView'));
const ModulesView = lazy(() => import('../pages/modules/ModulesView'));
const DocsView = lazy(() => import('../pages/docs/DocsView'));
const RequestsView = lazy(() => import('../pages/requests/RequestsView'));
const AIAssistantView = lazy(() => import('../pages/ai/AIAssistantView'));
const AutomationsView = lazy(() => import('../pages/automations/AutomationsView'));
const PeopleView = lazy(() => import('../pages/people/PeopleView'));
const SettingsView = lazy(() => import('../pages/settings/SettingsView'));
const ProfileView = lazy(() => import('../pages/profile/ProfileView'));
const MyWorkView = lazy(() => import('../pages/mywork/MyWorkView'));
const ActivityStreamView = lazy(() => import('../pages/activity/ActivityStreamView'));

function PageLoader() {
  return (
    <div className="w-full h-96 flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Sayfa yükleniyor...
      </span>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Navigate to="/panel" replace />} />
        <Route path="/panel" element={<DashboardView />} />
        <Route path="/benim-islerim" element={<MyWorkView />} />
        <Route path="/aktiviteler" element={<ActivityStreamView />} />
        <Route path="/projeler" element={<ProjectsView />} />
        <Route path="/projeler/:projectId" element={<ProjectDetailView />} />
        <Route path="/is-ogeleri" element={<WorkItemsView />} />
        
        <Route
          path="/donguler"
          element={
            <RoleRoute allowedRoles={[Roles.ADMIN, Roles.PROJECT_MANAGER, Roles.MEMBER]}>
              <CyclesView />
            </RoleRoute>
          }
        />
        
        <Route path="/moduller" element={<ModulesView />} />
        <Route path="/dokumanlar" element={<DocsView />} />
        <Route path="/talepler" element={<RequestsView />} />
        <Route path="/yapay-zeka" element={<AIAssistantView />} />
        <Route path="/otomasyonlar" element={<AutomationsView />} />
        <Route path="/ekip" element={<PeopleView />} />
        <Route path="/raporlar" element={<ReportsView />} />
        
        <Route
          path="/ayarlar"
          element={
            <RoleRoute allowedRoles={[Roles.ADMIN, Roles.PROJECT_MANAGER]}>
              <SettingsView />
            </RoleRoute>
          }
        />
        
        <Route path="/profil" element={<ProfileView />} />
        <Route path="*" element={<Navigate to="/panel" replace />} />
      </Routes>
    </Suspense>
  );
}

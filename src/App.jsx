import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Navbar from './components/layout/Navbar';
import DashboardView from './pages/dashboard/DashboardView';
import ProjectsView from './pages/projects/ProjectsView';
import ProjectDetailView from './pages/projects/ProjectDetailView';
import ReportsView from './pages/reports/ReportsView';
import WorkItemsView from './pages/workitems/WorkItemsView';
import CyclesView from './pages/cycles/CyclesView';
import ModulesView from './pages/modules/ModulesView';
import DocsView from './pages/docs/DocsView';
import RequestsView from './pages/requests/RequestsView';
import AIAssistantView from './pages/ai/AIAssistantView';
import AutomationsView from './pages/automations/AutomationsView';
import PeopleView from './pages/people/PeopleView';
import SettingsView from './pages/settings/SettingsView';
import LoginView from './pages/login/LoginView';
import ProfileView from './pages/profile/ProfileView';
import MyWorkView from './pages/mywork/MyWorkView';
import ActivityStreamView from './pages/activity/ActivityStreamView';
import ProtectedRoute from './components/layout/ProtectedRoute';

import { fetchProjects } from './store/slices/projectsSlice';
import { fetchWorkItems } from './store/slices/workItemsSlice';
import { fetchCycles } from './store/slices/cyclesSlice';
import { fetchModules } from './store/slices/modulesSlice';
import { fetchDocs } from './store/slices/docsSlice';
import { fetchPeople } from './store/slices/peopleSlice';
import { fetchRequests } from './store/slices/requestsSlice';
import { fetchSettings } from './store/slices/settingsSlice';
import { fetchAutomations } from './store/slices/automationsSlice';
import { fetchReports } from './store/slices/reportsSlice';
import { fetchAiInteractions } from './store/slices/aiSlice';
import { ToastProvider } from './contexts/ToastContext';
import ErrorBoundary from './components/layout/ErrorBoundary';

function AppDataFetcher() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchProjects());
      dispatch(fetchWorkItems());
      dispatch(fetchCycles());
      dispatch(fetchModules());
      dispatch(fetchDocs());
      dispatch(fetchPeople());
      dispatch(fetchRequests());
      dispatch(fetchSettings());
      dispatch(fetchAutomations());
      dispatch(fetchReports());
      dispatch(fetchAiInteractions());
    }
  }, [dispatch, isAuthenticated]);

  return null;
}

export default function App() {
  const activeRole = useSelector((state) => state.auth.activeRole);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <AppDataFetcher />
          <Routes>
            <Route path="/giris" element={<LoginView />} />

          <Route path="/*" element={
            <ProtectedRoute>
            <div className="w-full min-h-screen flex flex-col bg-slate-50 dark:bg-[#060911] transition-colors duration-400">
              <Navbar />

              <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-16">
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
                      activeRole !== 'Guest' ?
                      <CyclesView /> :

                      <Navigate to="/panel" replace />

                      } />
                    
                  <Route path="/moduller" element={<ModulesView />} />
                  <Route path="/dokumanlar" element={<DocsView />} />
                  <Route path="/talepler" element={<RequestsView />} />
                  <Route path="/yapay-zeka" element={<AIAssistantView />} />
                  <Route
                      path="/otomasyonlar"
                      element={
                      activeRole === 'Admin' || activeRole === 'Project Manager' ?
                      <AutomationsView /> :

                      <Navigate to="/panel" replace />

                      } />
                    
                  <Route
                      path="/raporlar"
                      element={
                      activeRole === 'Admin' || activeRole === 'Project Manager' ?
                      <ReportsView /> :

                      <Navigate to="/panel" replace />

                      } />
                    
                  <Route
                      path="/ekip"
                      element={
                      activeRole === 'Admin' || activeRole === 'Project Manager' ?
                      <PeopleView /> :

                      <Navigate to="/panel" replace />

                      } />
                    
                  <Route
                      path="/ayarlar"
                      element={
                      activeRole === 'Admin' || activeRole === 'Project Manager' ?
                      <SettingsView /> :

                      <Navigate to="/panel" replace />

                      } />
                    
                  <Route path="/profil" element={<ProfileView />} />
                  <Route path="*" element={<Navigate to="/panel" replace />} />
                </Routes>
              </main>
            </div>
          </ProtectedRoute>
            } />
      </Routes>
      </Router>
      </ToastProvider>
    </ErrorBoundary>);

}
import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Navbar from './components/layout/Navbar';
import LoginView from './pages/login/LoginView';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppProviders from './providers/AppProviders';
import AppRoutes from './routes/appRoutes';
import { initializeAllData } from './bootstrap/initializeApplication';

function AppDataLoader() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      initializeAllData(dispatch);
    }
  }, [dispatch, isAuthenticated]);

  return null;
}

export default function App() {
  return (
    <AppProviders>
      <AppDataLoader />
      <Routes>
        <Route path="/giris" element={<LoginView />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="w-full min-h-screen flex flex-col bg-slate-50 dark:bg-[#060911] transition-colors duration-400">
                <Navbar />
                <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-16">
                  <AppRoutes />
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </AppProviders>
  );
}
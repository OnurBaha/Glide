import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import ErrorBoundary from '../components/layout/ErrorBoundary';
import { ToastProvider } from '../contexts/ToastContext';

export default function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          {children}
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

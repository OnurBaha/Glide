import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { hasRole } from '../../constants/roles';

export default function RoleRoute({ allowedRoles = [], fallbackPath = '/panel', children }) {
  const activeRole = useSelector((state) => state.auth.activeRole);

  if (!hasRole(activeRole, allowedRoles)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

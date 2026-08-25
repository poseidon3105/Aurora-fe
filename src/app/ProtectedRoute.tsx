import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { tokenStore } from '../lib/axios';
import { routes } from './router';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  if (!tokenStore.hasSession()) {
    return <Navigate to={routes.signIn} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (tokenStore.hasSession()) {
    return <Navigate to={routes.dashboard} replace />;
  }

  return <>{children}</>;
};

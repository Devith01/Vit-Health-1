import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RoleName } from '../types/auth';

interface ProtectedRouteProps {
  allowedRoles?: RoleName[];
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <div className="min-h-screen bg-[#dceeff] flex items-center justify-center text-sm font-bold">Authenticating session...</div>;
  if (!isAuthenticated || !user) return <Navigate to="/" replace state={{ from: location }} />;
  if (allowedRoles && !allowedRoles.includes(user.roleName)) return <Navigate to="/student/dashboard" replace />;
  return children ? <>{children}</> : <Outlet />;
};

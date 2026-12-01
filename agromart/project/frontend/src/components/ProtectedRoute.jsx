import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * @param {'BUYER'|'SELLER'|'ADMIN'} [role] - if given, user must have this role.
 */
export default function ProtectedRoute({ role, children }) {
  const { isAuthenticated, roles, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner full label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (role && !roles.includes(role)) {
    if (role === 'SELLER') {
      return <Navigate to="/become-seller" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

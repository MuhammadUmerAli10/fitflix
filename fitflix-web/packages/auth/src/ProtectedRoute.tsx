'use client';

import { ReactNode, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import { UserRole } from './types';
import { Spinner } from '@fitflix/ui';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
  fallbackPath?: string;
}

export function ProtectedRoute({
  children,
  requiredRole,
  fallbackPath = '/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasRole } = useAuth();

  const shouldRedirect = !isAuthenticated || (requiredRole && !hasRole(requiredRole));

  useEffect(() => {
    if (isLoading || !shouldRedirect) {
      return;
    }

    const authAppUrl = process.env.NEXT_PUBLIC_AUTH_APP_URL || '';
    const appContext = process.env.NEXT_PUBLIC_APP_CONTEXT;
    const contextParam = appContext ? `?context=${appContext}` : '';
    window.location.href = `${authAppUrl}${fallbackPath}${contextParam}`;
  }, [isLoading, shouldRedirect, fallbackPath]);

  if (isLoading) {
    return <Spinner size="large" fullPage />;
  }

  if (shouldRedirect) {
    return null;
  }

  return <>{children}</>;
}

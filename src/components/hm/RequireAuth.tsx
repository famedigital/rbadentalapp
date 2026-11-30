import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSessionStore } from '../../store/useSessionStore';
import type { AppRole } from '../../types/hospital';

export function RequireAuth({
  roles,
  children,
}: {
  roles?: AppRole[];
  children: ReactNode;
}) {
  const session = useSessionStore((s) => s.session);
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(session.role)) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

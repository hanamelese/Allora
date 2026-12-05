import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { useMe } from '@/lib/queries';
import type { Role } from '@/lib/types';

export function FullPageLoader() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}

const LOGIN_FOR: Record<Role, string> = {
  SURVIVOR: '/get-started',
  PROVIDER_STAFF: '/partner/login',
  ADMIN: '/admin/login',
};

/** Deny by default: only the given role may render the children. */
export function RequireRole({ role, children, requireOnboarded = false }: { role: Role; children: ReactNode; requireOnboarded?: boolean }) {
  const { data: me, isLoading } = useMe();
  const location = useLocation();
  if (isLoading) return <FullPageLoader />;
  if (!me) return <Navigate to={LOGIN_FOR[role]} replace state={{ from: location.pathname }} />;
  if (me.role !== role) return <Navigate to="/" replace />;
  if (requireOnboarded && role === 'SURVIVOR' && !me.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

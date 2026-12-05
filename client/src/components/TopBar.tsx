import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, LogOut } from 'lucide-react';
import { useLogout, useMe } from '@/lib/queries';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { VoicePopover } from './VoicePopover';
import { QuickExit } from './QuickExit';
import { Logo } from './Logo';

export function ProfilePill({ alias }: { alias: string }) {
  const { t } = useTranslation();
  return (
    <Link
      to="/dashboard"
      aria-label={`${t('topbar.openDashboard')}: ${alias}`}
      className="inline-flex min-h-11 max-w-[12rem] items-center gap-2.5 rounded-full border-[1.5px] border-border bg-surface py-1 pl-1 pr-5 shadow-soft transition-[box-shadow,border-color] hover:border-input hover:shadow-lift"
    >
      <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary font-heading text-sm font-semibold uppercase text-white">
        {alias.trim().charAt(0)}
      </span>
      <span className="truncate font-medium">{alias}</span>
    </Link>
  );
}

export function TopBar() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="container flex min-h-16 flex-wrap items-center justify-between gap-2 rounded-[2rem] border-[1.5px] border-white/80 bg-surface/75 py-2 shadow-soft backdrop-blur-md sm:px-5">
        <Logo />
        <nav aria-label="Toolbar" className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <LanguageSwitcher />
          <VoicePopover />
          {me?.role === 'SURVIVOR' && me.onboarded && <ProfilePill alias={me.alias} />}
          {me && me.role !== 'SURVIVOR' && (
            <>
              <Button asChild variant="ghost" size="sm" className="min-h-10">
                <Link to={me.role === 'ADMIN' ? '/admin' : '/partner'}>
                  <LayoutDashboard aria-hidden />
                  <span className="hidden md:inline">{me.role === 'ADMIN' ? t('topbar.adminArea') : t('topbar.partnerArea')}</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" className="min-h-10" onClick={() => logout.mutate(undefined, { onSettled: () => (window.location.href = '/') })}>
                <LogOut aria-hidden />
                <span className="hidden md:inline">{t('common.signOut')}</span>
              </Button>
            </>
          )}
          <QuickExit />
        </nav>
      </div>
    </header>
  );
}

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TopBar } from './TopBar';
import { PrototypeNotice } from './PrototypeNotice';
import { HelpAssistant } from './HelpAssistant';

export function Layout({ children, dataEntry = false }: { children: ReactNode; dataEntry?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        {t('topbar.skip')}
      </a>
      <TopBar />
      {dataEntry && <PrototypeNotice />}
      <main id="main" className="flex-1 pb-28">
        {children}
      </main>
      <footer className="border-t border-border/60 py-6 text-center text-sm text-muted-foreground">
        <p className="container">{t('landing.footer')}</p>
      </footer>
      <HelpAssistant />
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="container flex flex-wrap items-end justify-between gap-4 pb-6 pt-8 sm:pt-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-lg text-muted-foreground">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

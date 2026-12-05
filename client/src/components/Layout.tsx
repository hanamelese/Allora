import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TopBar } from './TopBar';
import { HelpAssistant } from './HelpAssistant';
import { ChromeBlob } from './GlassBlobs';

export function Layout({ children }: { children: ReactNode; dataEntry?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Decorative glass blobs at the page edges, partially cropped. */}
      <ChromeBlob variant={1} className="-right-16 top-40 w-40 opacity-80 lg:w-48" />
      <ChromeBlob variant={2} className="-left-20 top-[70vh] w-36 opacity-70 lg:w-44" />
      <a href="#main" className="skip-link">
        {t('topbar.skip')}
      </a>
      <TopBar />
      <main id="main" className="relative flex-1 pb-28">
        {children}
      </main>
      <footer className="relative py-8 text-center text-sm text-muted-foreground">
        <p className="container">{t('landing.footer')}</p>
      </footer>
      <HelpAssistant />
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  back,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Optional link shown above the title, e.g. back to the Service Hub. */
  back?: { to: string; label: string };
}) {
  return (
    <div className="container flex flex-wrap items-end justify-between gap-4 pb-8 pt-8 sm:pt-12">
      <div className="max-w-2xl">
        {back && (
          <Link
            to={back.to}
            className="group mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-white/70 bg-surface/70 px-4 text-sm font-medium text-foreground shadow-soft backdrop-blur transition-colors hover:bg-surface"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none" aria-hidden />
            {back.label}
          </Link>
        )}
        <h1 className="text-3xl font-light sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 text-lg text-muted-foreground">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

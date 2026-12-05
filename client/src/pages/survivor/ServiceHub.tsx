import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, FileLock2, HeartPulse, ShieldCheck, Users, type LucideIcon } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Reveal } from '@/components/Reveal';
import { ChromeBlob } from '@/components/GlassBlobs';
import { cn } from '@/lib/utils';

type Service = {
  to: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  /** Artwork area behind the icon. */
  art: string;
  /** Icon disc. */
  disc: string;
  featured?: boolean;
};

/** Decorative rings behind each tile's icon. */
function Rings({ light }: { light?: boolean }) {
  const stroke = light ? 'rgba(255,255,255,0.35)' : 'rgba(29,41,69,0.16)';
  return (
    <svg aria-hidden viewBox="0 0 200 120" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <circle cx="170" cy="20" r="46" fill="none" stroke={stroke} strokeWidth="1.5" />
      <circle cx="170" cy="20" r="72" fill="none" stroke={stroke} strokeWidth="1.5" />
      <circle cx="18" cy="112" r="30" fill="none" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}

/** Service Hub (SDS §7.3). Static navigation page: a hero panel with the four services as selection tiles. */
export default function ServiceHub() {
  const { t } = useTranslation();
  const services: Service[] = [
    {
      to: '/report',
      icon: FileLock2,
      title: t('services.reportTitle'),
      desc: t('services.reportDesc'),
      art: 'bg-gradient-to-br from-primary via-primary to-accent-dark',
      disc: 'bg-white/15 text-white ring-1 ring-white/40',
      featured: true,
    },
    {
      to: '/connect/healthcare',
      icon: HeartPulse,
      title: t('services.healthTitle'),
      desc: t('services.healthDesc'),
      art: 'bg-gradient-to-br from-rose-soft to-rose/60',
      disc: 'bg-surface text-rose-dark',
    },
    {
      to: '/connect/psychosocial',
      icon: Users,
      title: t('services.psychTitle'),
      desc: t('services.psychDesc'),
      art: 'bg-gradient-to-br from-accent-soft to-accent/30',
      disc: 'bg-surface text-accent-dark',
    },
    {
      to: '/connect/protection',
      icon: ShieldCheck,
      title: t('services.protectionTitle'),
      desc: t('services.protectionDesc'),
      art: 'bg-gradient-to-br from-panel-light to-panel-deep',
      disc: 'bg-surface text-primary',
    },
  ];

  return (
    <Layout>
      <ChromeBlob variant={0} className="-left-16 top-28 w-40 opacity-90 lg:w-52" />

      {/* Hero panel */}
      <section className="container relative pt-6 sm:pt-10" aria-labelledby="hub-title">
        <div className="frost-deep relative overflow-hidden rounded-panel px-6 pb-36 pt-10 text-center sm:px-12 sm:pb-40 sm:pt-14 lg:pb-44">
          <ChromeBlob variant={2} className="-right-10 -top-10 w-36 opacity-90 lg:w-44" />
          <h1 id="hub-title" className="relative text-4xl font-light sm:text-5xl lg:text-6xl">
            {t('services.title')}
          </h1>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-foreground/85">{t('services.subtitle')}</p>
        </div>

        {/* Selection tiles, lifted over the bottom edge of the panel */}
        <ul className="relative z-10 mx-auto -mt-28 grid max-w-6xl gap-5 px-1 sm:-mt-32 sm:grid-cols-2 sm:px-4 lg:grid-cols-4 lg:px-6">
          {services.map((s, i) => (
            <li key={s.to} className={cn('h-full', i % 2 === 1 && 'lg:translate-y-8')}>
              <Reveal delay={i * 0.07} className="h-full">
                <Link
                  to={s.to}
                  className={cn(
                    'group hover-lift flex h-full flex-col overflow-hidden rounded-card border-[1.5px] border-white/80 bg-surface shadow-frost',
                    i % 2 === 0 ? 'rounded-tl-blob' : 'rounded-br-blob',
                  )}
                >
                  <div className={cn('relative flex h-36 items-center justify-center', s.art)}>
                    <Rings light={s.featured} />
                    <span
                      className={cn(
                        'relative flex size-20 items-center justify-center rounded-full shadow-lift transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none',
                        s.disc,
                      )}
                    >
                      <s.icon className="size-9" aria-hidden />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-6">
                    <h2 className="font-heading text-xl font-medium leading-snug">{s.title}</h2>
                    <p className="flex-1 text-foreground/80">{s.desc}</p>
                    <span
                      className={cn(
                        'mt-3 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-medium tracking-wide transition-colors',
                        s.featured
                          ? 'bg-primary text-white group-hover:bg-primary-dark'
                          : 'border-[1.5px] border-foreground/70 text-foreground group-hover:bg-primary group-hover:text-white',
                      )}
                    >
                      {t('services.open')}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
      <div className="h-16 lg:h-24" />
    </Layout>
  );
}

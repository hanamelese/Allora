import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bot, Building2, Eye, FileLock2, HeartHandshake, ListChecks, LogOut, ShieldCheck, Sparkles, UserRound, Waypoints } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { ChromeBlob } from '@/components/GlassBlobs';
import { Reveal } from '@/components/Reveal';
import { useMe } from '@/lib/queries';
import { cn } from '@/lib/utils';
import heroImage from '@/assets/hero.jpg';

/** Alternating oversized corner for staggered cards. */
const blobCorner = (i: number) => (i % 2 === 0 ? 'rounded-tl-blob' : 'rounded-br-blob');

export default function Landing() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const { data: me } = useMe();
  const startHref = me?.role === 'SURVIVOR' ? (me.onboarded ? '/services' : '/onboarding') : '/get-started';

  const caps = [
    { icon: FileLock2, title: t('landing.cap1Title'), desc: t('landing.cap1Desc') },
    { icon: HeartHandshake, title: t('landing.cap2Title'), desc: t('landing.cap2Desc') },
    { icon: Bot, title: t('landing.cap3Title'), desc: t('landing.cap3Desc') },
  ];
  const steps = [
    { icon: UserRound, title: t('landing.how1Title'), desc: t('landing.how1Desc') },
    { icon: ListChecks, title: t('landing.how2Title'), desc: t('landing.how2Desc') },
    { icon: Waypoints, title: t('landing.how3Title'), desc: t('landing.how3Desc') },
    { icon: Eye, title: t('landing.how4Title'), desc: t('landing.how4Desc') },
  ];
  const privacy = [
    { icon: ShieldCheck, title: t('landing.privacyConsentTitle'), desc: t('landing.privacyConsentDesc') },
    { icon: FileLock2, title: t('landing.privacyMinimumTitle'), desc: t('landing.privacyMinimumDesc') },
    { icon: LogOut, title: t('landing.privacyExitTitle'), desc: t('landing.privacyExitDesc') },
    { icon: Sparkles, title: t('landing.privacyHonestTitle'), desc: t('landing.privacyHonestDesc') },
  ];

  return (
    <Layout>
      {/* Extra chrome blobs for the landing page edges. */}
      <ChromeBlob variant={0} className="-left-24 top-24 w-52 opacity-90 lg:w-64" />
      <ChromeBlob variant={2} className="-right-20 top-[115vh] w-44 opacity-80 lg:w-56" />

      {/* Hero: one big rounded panel with a vertical side label and a huge light outlined wordmark. */}
      <section className="container relative pt-6 sm:pt-10" aria-labelledby="hero-title">
        <div className="frost-deep relative overflow-visible rounded-panel px-5 pb-10 pt-10 sm:px-10 sm:pb-14 lg:px-16 lg:pb-16 lg:pt-14">
          <p
            aria-hidden
            className="absolute right-4 top-1/2 hidden max-h-[80%] -translate-y-1/2 overflow-hidden font-heading text-sm font-light uppercase tracking-display text-foreground/80 [writing-mode:vertical-rl] lg:block"
          >
            {t('app.tagline')}
          </p>

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:pr-10">
            <div className="relative z-10 text-center lg:text-left">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border-[1.5px] border-white/70 bg-surface/70 px-4 py-1.5 text-sm font-medium text-foreground lg:sr-only">
                <ShieldCheck className="size-4" aria-hidden />
                {t('app.tagline')}
              </p>
              <h1 id="hero-title" className="text-4xl font-light leading-[1.1] sm:text-5xl lg:text-6xl">
                {t('landing.heroTitle')}
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-foreground/85 lg:mx-0">{t('landing.heroSubtitle')}</p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link to={startHref}>
                    {t('landing.getStarted')}
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
                {!me && (
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                    <Link to="/get-started?mode=signin">{t('landing.signIn')}</Link>
                  </Button>
                )}
              </div>
            </div>

            <div className="relative">
              {/* Giant thin outlined wordmark behind the visual. Decorative. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-heading text-[clamp(3rem,10vw,8.5rem)] font-extralight uppercase leading-none tracking-[0.08em] text-transparent [-webkit-text-stroke:1.5px_rgba(29,41,69,0.45)] lg:-top-16"
              >
                {t('app.name')}
              </span>
              {/* The artwork sits on plain white, so multiply blending drops the white into the panel colour and
                  the illustration can break out past the panel edge without a fake cut-out. */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 mx-auto w-full max-w-sm mix-blend-multiply sm:max-w-md lg:-mb-32 lg:-mr-6 lg:-mt-8 lg:max-w-none"
              >
                <img
                  src={heroImage}
                  alt=""
                  width={736}
                  height={736}
                  decoding="async"
                  className="relative aspect-square w-full object-contain"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating pill bar: the three headline capabilities, centre item raised. */}
      <section className="container relative z-20 -mt-6 lg:mt-12" aria-labelledby="caps-title">
        <h2 id="caps-title" className="section-title mb-8 mt-14 lg:mt-24">
          {t('landing.capabilitiesTitle')}
        </h2>
        <Reveal>
          <ul className="pill-bar mx-auto grid max-w-5xl gap-2 rounded-[2.5rem] p-2 md:grid-cols-[1fr_1.2fr_1fr] md:items-center md:rounded-full md:p-3">
            {caps.map((c, i) => {
              const center = i === 1;
              return (
                <li
                  key={c.title}
                  className={cn(
                    'flex flex-col items-center gap-2 px-5 py-5 text-center',
                    center ? 'rounded-[2rem] bg-surface shadow-frost md:-my-6 md:rounded-[2.5rem] md:py-8' : 'rounded-[2rem]',
                  )}
                >
                  <c.icon className={cn('size-6', center ? 'text-accent' : 'text-foreground')} aria-hidden />
                  <h3 className={cn('font-heading leading-snug', center ? 'text-lg font-medium' : 'text-base font-medium')}>{c.title}</h3>
                  <p className="text-sm text-foreground/80">{c.desc}</p>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>

      {/* How it works: staggered cards with one oversized corner. */}
      <section className="container py-20 sm:py-28" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title mb-12">
          {t('landing.howTitle')}
        </h2>
        <ol className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
          {steps.map((s, i) => (
            <li key={s.title} className={cn(i % 2 === 1 && 'sm:translate-y-10')}>
              <Reveal delay={i * 0.06} className="h-full">
                <div className={cn('hover-lift frost relative h-full rounded-card p-7 sm:p-9', blobCorner(i))}>
                <span className="absolute right-7 top-6 font-heading text-4xl font-extralight text-muted-foreground" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mb-5 flex size-12 items-center justify-center rounded-full bg-panel text-foreground">
                  <s.icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl">
                  <span className="sr-only">{i + 1}. </span>
                  {s.title}
                </h3>
                <p className="mt-2 text-foreground/80">{s.desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Privacy and safety: centred text block with a dark pill button. */}
      <section className="container pb-20 sm:pb-28" aria-labelledby="privacy-title">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 id="privacy-title" className="section-title mb-10">
            {t('landing.privacyTitle')}
          </h2>
          <ul className="grid gap-x-10 gap-y-8 text-left sm:grid-cols-2">
            {privacy.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-surface">
                  <p.icon className="size-5 text-foreground" aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg">{p.title}</h3>
                  <p className="mt-1 text-foreground/80">{p.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-12">
            <Link to={startHref}>
              {t('landing.getStarted')}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </Reveal>
      </section>

      {/* Partner call-to-action: wide framed feature card. */}
      <section className="container pb-16" aria-labelledby="partner-title">
        <Reveal>
          <div className="frost relative mx-auto max-w-5xl overflow-hidden rounded-panel p-2">
            <div className="flex flex-col items-start gap-6 rounded-[2.4rem] border-[1.5px] border-border/60 bg-gradient-to-br from-surface to-panel-light p-8 md:flex-row md:items-center md:justify-between md:p-12">
              <div className="flex gap-5">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-white shadow-soft">
                  <Building2 className="size-7" aria-hidden />
                </span>
                <div>
                  <h2 id="partner-title" className="text-2xl sm:text-3xl">
                    {t('landing.partnerTitle')}
                  </h2>
                  <p className="mt-2 text-foreground/80">{t('landing.partnerDesc')}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/partner/register">{t('landing.partnerCta')}</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/partner/login">{t('landing.partnerSignIn')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </Layout>
  );
}

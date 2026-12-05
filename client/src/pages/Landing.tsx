import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, Building2, Eye, FileLock2, HeartHandshake, LogOut, ShieldCheck, Sparkles, UserRound, Waypoints, ListChecks } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMe } from '@/lib/queries';

function BridgeMotif() {
  return (
    <svg viewBox="0 0 600 220" className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full opacity-70" aria-hidden>
      <defs>
        <linearGradient id="arc" x1="0" x2="1">
          <stop offset="0" stopColor="#0F766E" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#7C6FD6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F4A7B9" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.4" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="300" cy="70" rx="160" ry="70" fill="url(#glow)" />
      <path d="M20 200 C 160 40, 440 40, 580 200" stroke="url(#arc)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M60 200 C 180 80, 420 80, 540 200" stroke="url(#arc)" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      {[100, 160, 220, 280, 340, 400, 460].map((x, i) => {
        const y = 200 - Math.sin(((x - 20) / 560) * Math.PI) * 118;
        return <line key={i} x1={x} y1={y} x2={x} y2={200} stroke="url(#arc)" strokeWidth="2" opacity="0.5" />;
      })}
    </svg>
  );
}

export default function Landing() {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const startHref = me?.role === 'SURVIVOR' ? (me.onboarded ? '/services' : '/onboarding') : '/get-started';

  const caps = [
    { icon: FileLock2, title: t('landing.cap1Title'), desc: t('landing.cap1Desc'), tone: 'bg-primary-soft text-primary' },
    { icon: HeartHandshake, title: t('landing.cap2Title'), desc: t('landing.cap2Desc'), tone: 'bg-rose-soft text-rose-dark' },
    { icon: Bot, title: t('landing.cap3Title'), desc: t('landing.cap3Desc'), tone: 'bg-accent-soft text-accent-dark' },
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
      <section className="hero-gradient relative overflow-hidden">
        <BridgeMotif />
        <div className="container relative pb-28 pt-14 text-center sm:pb-36 sm:pt-20">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mx-auto max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface/80 px-4 py-1 text-sm font-medium text-primary-dark">
              <ShieldCheck className="size-4" aria-hidden />
              {t('app.tagline')}
            </p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">{t('landing.heroTitle')}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground sm:text-xl">{t('landing.heroSubtitle')}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
          </motion.div>
        </div>
      </section>

      <section className="container py-14" aria-labelledby="caps-title">
        <h2 id="caps-title" className="mb-8 text-center text-3xl font-bold">
          {t('landing.capabilitiesTitle')}
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {caps.map((c, i) => (
            <motion.div key={c.title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Card className="h-full p-6">
                <span className={`mb-4 flex size-12 items-center justify-center rounded-2xl ${c.tone}`}>
                  <c.icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl font-semibold">{c.title}</h3>
                <p className="mt-2 text-muted-foreground">{c.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-14" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title" className="mb-8 text-center text-3xl font-bold">
            {t('landing.howTitle')}
          </h2>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-border bg-background p-6">
                <span className="absolute right-5 top-5 font-heading text-3xl font-extrabold text-primary/15" aria-hidden>
                  {i + 1}
                </span>
                <s.icon className="mb-3 size-7 text-primary" aria-hidden />
                <h3 className="text-lg font-semibold">
                  <span className="sr-only">{i + 1}. </span>
                  {s.title}
                </h3>
                <p className="mt-1 text-muted-foreground">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container py-14" aria-labelledby="privacy-title">
        <h2 id="privacy-title" className="mb-8 text-center text-3xl font-bold">
          {t('landing.privacyTitle')}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {privacy.map((p) => (
            <div key={p.title} className="flex gap-4 rounded-2xl bg-primary-soft/60 p-6">
              <p.icon className="size-7 shrink-0 text-primary" aria-hidden />
              <div>
                <h3 className="text-lg font-semibold">{p.title}</h3>
                <p className="mt-1 text-muted-foreground">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-16" aria-labelledby="partner-title">
        <Card className="flex flex-col items-start gap-5 bg-gradient-to-br from-surface to-accent-soft p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <Building2 className="size-10 shrink-0 text-accent-dark" aria-hidden />
            <div>
              <h2 id="partner-title" className="text-2xl font-bold">
                {t('landing.partnerTitle')}
              </h2>
              <p className="mt-1 text-muted-foreground">{t('landing.partnerDesc')}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="ai" size="lg">
              <Link to="/partner/register">{t('landing.partnerCta')}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/partner/login">{t('landing.partnerSignIn')}</Link>
            </Button>
          </div>
        </Card>
      </section>
    </Layout>
  );
}

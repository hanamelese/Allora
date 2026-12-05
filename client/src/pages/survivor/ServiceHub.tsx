import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowRight, FileLock2, HeartPulse, ShieldCheck, Users } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';

/** Service Hub (SDS §7.3). Static navigation page. */
export default function ServiceHub() {
  const { t } = useTranslation();
  const cards = [
    { to: '/report', icon: FileLock2, title: t('services.reportTitle'), desc: t('services.reportDesc'), tone: 'bg-primary text-white' },
    { to: '/connect/healthcare', icon: HeartPulse, title: t('services.healthTitle'), desc: t('services.healthDesc'), tone: 'bg-rose-soft text-rose-dark' },
    { to: '/connect/psychosocial', icon: Users, title: t('services.psychTitle'), desc: t('services.psychDesc'), tone: 'bg-accent-soft text-accent-dark' },
    { to: '/connect/protection', icon: ShieldCheck, title: t('services.protectionTitle'), desc: t('services.protectionDesc'), tone: 'bg-primary-soft text-primary-dark' },
  ];
  return (
    <Layout>
      <PageHeader title={t('services.title')} subtitle={t('services.subtitle')} />
      <div className="container grid gap-5 sm:grid-cols-2">
        {cards.map((c, i) => (
          <motion.div key={c.to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link to={c.to} className="group block h-full rounded-2xl">
              <Card className="flex h-full flex-col gap-4 p-6 transition-shadow group-hover:shadow-lift sm:p-8">
                <span className={`flex size-14 items-center justify-center rounded-2xl ${c.tone}`}>
                  <c.icon className="size-7" aria-hidden />
                </span>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{c.title}</h2>
                  <p className="mt-2 text-muted-foreground">{c.desc}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary-dark">
                    <ShieldCheck className="size-4" aria-hidden />
                    {t('services.consentNote')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 font-semibold text-primary">
                  {t('services.open')}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}

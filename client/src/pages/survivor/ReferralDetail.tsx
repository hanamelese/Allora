import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowLeft, Undo2 } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useToast } from '@/components/Toast';
import { mockSurvivorReferral as ref } from '@/mock/data';

/** Referral detail (survivor). UI-only shell with mock data in Phase 1. */
export default function ReferralDetail() {
  const { t } = useTranslation();
  const toast = useToast();
  return (
    <Layout>
      <PageHeader title={t('referralDetail.title')} actions={<SampleBadge />} />
      <div className="container max-w-3xl space-y-5">
        <Card>
          <CardHeader>
            <p className="text-sm text-muted-foreground">{t('referralDetail.sentTo')}</p>
            <CardTitle className="text-xl">{ref.provider}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge>{t(`options.serviceCategory.${ref.category}`)}</Badge>
              <Badge variant="ai">
                {t('referralDetail.status')}: {t(`referralStatus.${ref.status}`)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <h3 className="mb-3 font-semibold">{t('referralDetail.timeline')}</h3>
            <ol className="space-y-3 border-l-2 border-primary/20 pl-5">
              {ref.updates.map((u) => (
                <li key={u.at} className="relative">
                  <span className="absolute -left-[1.6rem] top-1.5 size-3 rounded-full bg-primary" aria-hidden />
                  <p className="font-semibold">{t(`referralStatus.${u.status}`)}</p>
                  <p className="text-sm text-muted-foreground">{u.at}</p>
                  {u.message && <p className="mt-1 rounded-xl bg-muted/60 px-3 py-2">{u.message}</p>}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card className="p-5">
          <p className="mb-3 text-muted-foreground">{t('referralDetail.withdrawNote')}</p>
          <Button variant="dangerOutline" onClick={() => toast(t('common.laterPhase'), 'info')}>
            <Undo2 aria-hidden />
            {t('referralDetail.withdraw')}
          </Button>
        </Card>
        <Button asChild variant="ghost">
          <Link to="/dashboard">
            <ArrowLeft aria-hidden />
            {t('dashboard.title')}
          </Link>
        </Button>
      </div>
    </Layout>
  );
}

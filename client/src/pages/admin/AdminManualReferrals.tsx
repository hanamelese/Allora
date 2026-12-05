import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Printer, Truck } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useToast } from '@/components/Toast';
import { mockManualReferrals } from '@/mock/data';

/** Manual Referral Desk (SDS §7.6). UI-only shell with mock data in Phase 1. */
export default function AdminManualReferrals() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const later = () => toast(t('common.laterPhase'), 'info');
  return (
    <Layout>
      <PageHeader title={t('admin.manualTitle')} actions={<SampleBadge />} />
      <div className="container space-y-4">
        <Button asChild variant="ghost">
          <Link to="/admin">
            <ArrowLeft aria-hidden />
            {t('admin.queueTitle')}
          </Link>
        </Button>
        <Card>
          <ul className="divide-y divide-border">
            {mockManualReferrals.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-semibold">{r.provider}</p>
                  <p className="text-sm text-muted-foreground">
                    {t('admin.deliveryChannel')}: {r.channel} · {new Date(r.createdAt).toLocaleDateString(i18n.language)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={r.status === 'DELIVERED_MANUALLY' ? 'success' : 'warning'}>{t(`referralStatus.${r.status}`)}</Badge>
                  <Button size="sm" variant="outline" onClick={later}>
                    <Printer aria-hidden />
                    {t('admin.printPackage')}
                  </Button>
                  {r.status === 'PENDING_MANUAL_DELIVERY' && (
                    <Button size="sm" onClick={later}>
                      <Truck aria-hidden />
                      {t('admin.markDelivered')}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Layout>
  );
}

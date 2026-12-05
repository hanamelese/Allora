import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Inbox, Store } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useMe } from '@/lib/queries';
import { mockPartnerReferrals } from '@/mock/data';
import { cn } from '@/lib/utils';

const FILTERS = ['ALL', 'SENT', 'RECEIVED', 'IN_REVIEW', 'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED', 'WITHDRAWN'] as const;

/** Partner Dashboard inbox (SDS §7.6). UI-only shell with mock data in Phase 1. */
export default function PartnerInbox() {
  const { t, i18n } = useTranslation();
  const { data: me } = useMe();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const rows = mockPartnerReferrals.filter((r) => filter === 'ALL' || r.status === filter);
  return (
    <Layout dataEntry>
      <PageHeader
        title={t('partner.inboxTitle')}
        subtitle={me?.provider?.name}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SampleBadge />
            <Button asChild variant="outline">
              <Link to="/partner/listing">
                <Store aria-hidden />
                {t('partner.listing')}
              </Link>
            </Button>
          </div>
        }
      />
      <div className="container space-y-5">
        <div role="group" aria-label={t('partner.filterStatus')} className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn('min-h-10 rounded-full border px-4 text-sm font-medium', filter === f ? 'border-primary bg-primary text-white' : 'border-border bg-surface hover:bg-muted')}
            >
              {f === 'ALL' ? t('partner.all') : t(`referralStatus.${f}`)}
            </button>
          ))}
        </div>
        <Card>
          <ul className="divide-y divide-border">
            {rows.length === 0 && <li className="p-6 text-muted-foreground">{t('admin.noPending')}</li>}
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-3">
                  <Inbox className="size-5 text-muted-foreground" aria-hidden />
                  <div>
                    <p className="font-semibold">{r.status === 'WITHDRAWN' ? t('partner.withdrawn') : r.alias}</p>
                    <p className="text-sm text-muted-foreground">
                      {t(`options.serviceCategory.${r.category}`)} · {t('partner.received', { date: new Date(r.receivedAt).toLocaleDateString(i18n.language) })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={r.status === 'WITHDRAWN' ? 'muted' : 'default'}>{t(`referralStatus.${r.status}`)}</Badge>
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/partner/referrals/${r.id}`}>{t('partner.open')}</Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Layout>
  );
}

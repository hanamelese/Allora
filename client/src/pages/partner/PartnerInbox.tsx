import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ban, Inbox, Store } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMe, usePartnerReferrals } from '@/lib/queries';
import { cn } from '@/lib/utils';

const FILTERS = ['', 'SENT', 'RECEIVED', 'IN_REVIEW', 'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED', 'WITHDRAWN'] as const;

/** Partner Dashboard referral inbox with status filters (SDS §7.6). */
export default function PartnerInbox() {
  const { t, i18n } = useTranslation();
  const { data: me } = useMe();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('');
  const { data: rows = [], isLoading, isError } = usePartnerReferrals(filter);
  const statusLabel = (s: string) => (s === 'WITHDRAWN' ? t('partner.withdrawn') : t(`partner.status.${s}`));

  return (
    <Layout dataEntry>
      <PageHeader
        title={t('partner.inboxTitle')}
        subtitle={me?.provider?.name}
        actions={
          <Button asChild variant="outline">
            <Link to="/partner/listing">
              <Store aria-hidden />
              {t('partner.listing')}
            </Link>
          </Button>
        }
      />
      <div className="container space-y-5">
        <div role="group" aria-label={t('partner.filterStatus')} className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn('min-h-10 rounded-full border px-4 text-sm font-medium', filter === f ? 'border-primary bg-primary text-white' : 'border-border bg-surface hover:bg-muted')}
            >
              {f === '' ? t('partner.all') : statusLabel(f)}
            </button>
          ))}
        </div>
        <Card>
          <ul className="divide-y divide-border">
            {isLoading && <li className="p-6 text-muted-foreground">{t('common.loading')}</li>}
            {isError && <li className="p-6 text-danger">{t('common.errorGeneric')}</li>}
            {!isLoading && !isError && rows.length === 0 && <li className="p-6 text-muted-foreground">{t('partner.empty')}</li>}
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-3">
                  {r.withdrawn ? <Ban className="size-5 text-muted-foreground" aria-hidden /> : <Inbox className="size-5 text-muted-foreground" aria-hidden />}
                  <div>
                    <p className="font-semibold">{r.withdrawn ? t('partner.withdrawn') : r.alias ?? t('common.notProvided')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t(`options.serviceCategory.${r.category}`)} · {t('partner.received', { date: new Date(r.createdAt).toLocaleDateString(i18n.language) })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={r.withdrawn ? 'muted' : 'default'}>{statusLabel(r.status)}</Badge>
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

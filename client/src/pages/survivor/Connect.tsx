import { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CircleCheck } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProviderCard } from '@/components/ProviderCard';
import { ConsentModal } from '@/components/ConsentModal';
import { ReferralPreview } from '@/components/ReferralPreview';
import { ProviderFilters, emptyProviderFilters, type ProviderFilterValues } from '@/components/ProviderFilters';
import { SampleBadge } from '@/components/PrototypeNotice';
import { mockPackage, mockProviders, type MockProvider } from '@/mock/data';
import { isOpenNow } from '@/lib/hours';
import type { ServiceCategory } from '@/lib/types';

const CATEGORY_PARAM: Record<string, ServiceCategory> = {
  legal: 'LEGAL',
  healthcare: 'HEALTHCARE',
  psychosocial: 'PSYCHOSOCIAL',
  protection: 'PROTECTION',
};

/** Service connection (SDS §7.5). UI-only shell with mock providers until Phase 4 (matching). */
export default function Connect() {
  const { t } = useTranslation();
  const { category: param = '' } = useParams();
  const category = CATEGORY_PARAM[param.toLowerCase()];
  const [filters, setFilters] = useState<ProviderFilterValues>(emptyProviderFilters);
  const { region, language, openNow, volunteer } = filters;
  const [unticked, setUnticked] = useState<Set<string>>(new Set());
  const fields = mockPackage.map((f) => (f.state === 'SHARED' && unticked.has(f.key) ? { ...f, state: 'NOT_SHARED' as const } : f));
  const [selected, setSelected] = useState<MockProvider | null>(null);
  const [stage, setStage] = useState<'list' | 'consent' | 'preview' | 'sent'>('list');

  const providers = useMemo(
    () =>
      mockProviders.filter(
        (p) =>
          category &&
          p.categories.includes(category) &&
          (!region || p.region === region) &&
          (!language || p.languages.includes(language as 'am' | 'en')) &&
          (!openNow || isOpenNow(p.workingHours)) &&
          (!volunteer || p.isVolunteer),
      ),
    [category, region, language, openNow, volunteer],
  );

  if (!category) return <Navigate to="/services" replace />;
  const catLabel = t(`options.serviceCategory.${category}`);

  return (
    <Layout dataEntry>
      <PageHeader title={t('connect.title', { category: catLabel })} subtitle={t('connect.subtitle')} actions={<SampleBadge />} back={{ to: '/services', label: t('common.backToServices') }} />
      <div className="container space-y-6">
        {stage === 'sent' ? (
          <Card className="p-8 text-center">
            <CircleCheck className="mx-auto mb-4 size-14 text-success" aria-hidden />
            <h2 className="text-2xl font-light">{t('report.sentTitle')}</h2>
            <p className="mt-2 text-muted-foreground">{t('report.sentBody')}</p>
            <Button className="mt-6" onClick={() => setStage('list')}>
              {t('common.back')}
            </Button>
          </Card>
        ) : stage === 'preview' && selected ? (
          <div className="max-w-3xl space-y-4">
            <ReferralPreview
              fields={fields}
              submissionMode={selected.submissionMode}
              onToggle={(key, share) =>
                setUnticked((prev) => {
                  const next = new Set(prev);
                  if (share) next.delete(key);
                  else next.add(key);
                  return next;
                })
              }
              onSend={() => setStage('sent')}
            />
            <Button variant="ghost" onClick={() => setStage('list')}>
              {t('common.back')}
            </Button>
          </div>
        ) : (
          <>
            <ProviderFilters value={filters} onChange={setFilters} />
            {providers.length === 0 ? (
              <p className="text-muted-foreground">{t('connect.noResults')}</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {providers.map((p, idx) => (
                  <ProviderCard
                    key={p.id}
                    corner={idx % 2 === 0 ? 'tl' : 'br'}
                    provider={p}
                    onConnect={() => {
                      setSelected(p);
                      setStage('consent');
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
        <ConsentModal
          open={stage === 'consent' && !!selected}
          providerName={selected?.name ?? ''}
          fields={fields}
          onDecline={() => setStage('list')}
          onConsent={() => setStage('preview')}
        />
      </div>
    </Layout>
  );
}

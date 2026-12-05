import { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CircleCheck, SlidersHorizontal } from 'lucide-react';
import { REGIONS } from '@shared/fields';
import { Layout, PageHeader } from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ProviderCard } from '@/components/ProviderCard';
import { ConsentModal } from '@/components/ConsentModal';
import { ReferralPreview } from '@/components/ReferralPreview';
import { OptionSelect } from '@/components/form';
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

/** Service connection (SDS §7.5). UI-only shell with mock providers in Phase 1. */
export default function Connect() {
  const { t } = useTranslation();
  const { category: param = '' } = useParams();
  const category = CATEGORY_PARAM[param.toLowerCase()];
  const [region, setRegion] = useState('');
  const [language, setLanguage] = useState('');
  const [openNow, setOpenNow] = useState(false);
  const [volunteer, setVolunteer] = useState(false);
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
      <PageHeader title={t('connect.title', { category: catLabel })} subtitle={t('connect.subtitle')} actions={<SampleBadge />} />
      <div className="container space-y-6">
        {stage === 'sent' ? (
          <Card className="p-8 text-center">
            <CircleCheck className="mx-auto mb-4 size-14 text-success" aria-hidden />
            <h2 className="text-2xl font-bold">{t('report.sentTitle')}</h2>
            <p className="mt-2 text-muted-foreground">{t('report.sentBody')}</p>
            <Button className="mt-6" onClick={() => setStage('list')}>
              {t('common.back')}
            </Button>
          </Card>
        ) : stage === 'preview' && selected ? (
          <div className="max-w-3xl space-y-4">
            <ReferralPreview fields={mockPackage} submissionMode={selected.submissionMode} onSend={() => setStage('sent')} />
            <Button variant="ghost" onClick={() => setStage('list')}>
              {t('common.back')}
            </Button>
          </div>
        ) : (
          <>
            <Card className="p-5">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <SlidersHorizontal className="size-5" aria-hidden />
                {t('connect.filters')}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="f-region">{t('connect.filterRegion')}</Label>
                  <OptionSelect id="f-region" value={region} onChange={setRegion} options={REGIONS} labelFor={(v) => t(`options.region.${v}`)} placeholder={t('connect.any')} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="f-lang">{t('connect.filterLanguage')}</Label>
                  <OptionSelect id="f-lang" value={language} onChange={setLanguage} options={['am', 'en']} labelFor={(v) => t(`options.language.${v}`)} placeholder={t('connect.any')} />
                </div>
                <div className="flex items-center gap-3 sm:pt-7">
                  <Checkbox id="f-open" checked={openNow} onCheckedChange={(c) => setOpenNow(c === true)} />
                  <Label htmlFor="f-open" className="font-normal">
                    {t('connect.filterOpenNow')}
                  </Label>
                </div>
                <div className="flex items-center gap-3 sm:pt-7">
                  <Checkbox id="f-vol" checked={volunteer} onCheckedChange={(c) => setVolunteer(c === true)} />
                  <Label htmlFor="f-vol" className="font-normal">
                    {t('connect.filterVolunteer')}
                  </Label>
                </div>
              </div>
            </Card>
            {providers.length === 0 ? (
              <p className="text-muted-foreground">{t('connect.noResults')}</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {providers.map((p) => (
                  <ProviderCard
                    key={p.id}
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
          fields={mockPackage}
          onDecline={() => setStage('list')}
          onConsent={() => setStage('preview')}
        />
      </div>
    </Layout>
  );
}

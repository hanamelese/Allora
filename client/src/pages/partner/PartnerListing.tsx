import { useTranslation } from 'react-i18next';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useToast } from '@/components/Toast';
import { DAY_ORDER } from '@/lib/hours';
import { mockProviders } from '@/mock/data';

/** Partner listing editor (SDS §7.6). UI-only shell with mock data in Phase 1. */
export default function PartnerListing() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const p = mockProviders[0];
  const dayName = (d: string) => new Intl.DateTimeFormat(i18n.language, { weekday: 'long' }).format(new Date(Date.UTC(2026, 0, 5 + DAY_ORDER.indexOf(d as never))));
  const field = (id: string, label: string, value?: string) => (
    <VoiceField id={id} label={label}>
      <Input {...fieldAria(id)} defaultValue={value} autoComplete="off" />
    </VoiceField>
  );
  return (
    <Layout dataEntry>
      <PageHeader title={t('partner.listingTitle')} subtitle={p.name} actions={<SampleBadge />} />
      <div className="container max-w-4xl">
        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="flex items-center gap-3 rounded-2xl bg-primary-soft p-4">
              <Switch id="avail" defaultChecked className="data-[state=checked]:bg-primary" />
              <Label htmlFor="avail">{t('partner.availability')}</Label>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {field('pl-city', t('partnerReg.city'), p.city)}
              {field('pl-address', t('partnerReg.addressNote'), p.addressNote)}
              {field('pl-web', t('partnerReg.website'), p.contactChannels.website)}
              {field('pl-phone', t('partnerReg.phone'), p.contactChannels.phone)}
              {field('pl-email', t('partnerReg.email'), p.contactChannels.email)}
              {field('pl-inperson', t('partnerReg.inPerson'), p.contactChannels.inPerson)}
            </div>
            <fieldset className="space-y-3">
              <legend className="text-base font-semibold">{t('partnerReg.workingHours')}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {DAY_ORDER.map((d) => {
                  const h = p.workingHours[d];
                  return (
                    <div key={d} className="flex items-center gap-2 rounded-2xl border-[1.5px] border-border/80 px-3 py-2">
                      <span className="w-24 shrink-0 text-sm font-medium">{dayName(d)}</span>
                      <Input type="time" aria-label={`${dayName(d)} open`} className="min-h-10" defaultValue={h?.open} />
                      <span aria-hidden>–</span>
                      <Input type="time" aria-label={`${dayName(d)} close`} className="min-h-10" defaultValue={h?.close} />
                    </div>
                  );
                })}
              </div>
            </fieldset>
            <div className="flex justify-end">
              <Button size="lg" onClick={() => toast(t('common.laterPhase'), 'info')}>
                {t('partner.listingSave')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

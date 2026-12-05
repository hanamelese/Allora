import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck, Upload } from 'lucide-react';
import { ISSUE_TYPES, REGIONS, SERVICE_CATEGORIES } from '@shared/fields';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { CheckboxGroup, ChoiceRadios, OptionSelect } from '@/components/form';
import { SampleBadge } from '@/components/PrototypeNotice';
import { DAY_ORDER } from '@/lib/hours';

/** Provider registration (SDS §7.6). UI-only shell in Phase 1: nothing is submitted. */
function RegistrationForm({ kind, onDone }: { kind: 'org' | 'ind'; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const [cats, setCats] = useState<string[]>([]);
  const [langs, setLangs] = useState<string[]>([]);
  const [issues, setIssues] = useState<string[]>([]);
  const [region, setRegion] = useState('');
  const [vol, setVol] = useState('no');
  const p = (k: string) => `${kind}-${k}`;
  const dayName = (d: string) => new Intl.DateTimeFormat(i18n.language, { weekday: 'long' }).format(new Date(Date.UTC(2026, 0, 5 + DAY_ORDER.indexOf(d as never))));

  const text = (k: string, label: string, opts: { type?: string; help?: string; required?: boolean; area?: boolean } = {}) => (
    <VoiceField id={p(k)} label={label} help={opts.help} required={opts.required} kind={opts.type === 'password' ? 'choice' : 'text'}>
      {opts.area ? <Textarea {...fieldAria(p(k), opts.help)} rows={3} className="min-h-24" /> : <Input type={opts.type ?? 'text'} {...fieldAria(p(k), opts.help)} autoComplete="off" />}
    </VoiceField>
  );

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onDone();
      }}
    >
      <div className="grid gap-6 md:grid-cols-2">
        {text('name', t('partnerReg.name'), { required: true })}
        <VoiceField id={p('region')} kind="choice" label={t('partnerReg.region')} required>
          <OptionSelect id={p('region')} value={region} onChange={setRegion} options={REGIONS} labelFor={(v) => t(`options.region.${v}`)} placeholder={t('common.selectPlaceholder')} />
        </VoiceField>
        {text('city', t('partnerReg.city'), { required: true })}
        {text('address', t('partnerReg.addressNote'))}
      </div>
      <VoiceField id={p('cats')} group kind="choice" label={t('partnerReg.categories')} required>
        <CheckboxGroup idPrefix={p('cats')} value={cats} onChange={setCats} options={SERVICE_CATEGORIES} labelFor={(v) => t(`options.serviceCategory.${v}`)} />
      </VoiceField>
      {text('desc', t('partnerReg.description'), { required: true, area: true })}
      <div className="grid gap-6 md:grid-cols-2">
        {text('web', t('partnerReg.website'), { type: 'url' })}
        {text('phone', t('partnerReg.phone'), { type: 'tel' })}
        {text('email', t('partnerReg.email'), { type: 'email' })}
        {text('inperson', t('partnerReg.inPerson'))}
      </div>
      <fieldset className="space-y-3">
        <legend className="text-base font-semibold">{t('partnerReg.workingHours')}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {DAY_ORDER.map((d) => (
            <div key={d} className="flex items-center gap-2 rounded-2xl border-[1.5px] border-border/80 px-3 py-2">
              <span className="w-24 shrink-0 text-sm font-medium">{dayName(d)}</span>
              <Input type="time" aria-label={`${dayName(d)} open`} className="min-h-10" defaultValue={d === 'sun' ? '' : '08:30'} />
              <span aria-hidden>–</span>
              <Input type="time" aria-label={`${dayName(d)} close`} className="min-h-10" defaultValue={d === 'sun' ? '' : '17:00'} />
            </div>
          ))}
        </div>
      </fieldset>
      <VoiceField id={p('langs')} group kind="choice" label={t('partnerReg.languages')} required>
        <CheckboxGroup idPrefix={p('langs')} value={langs} onChange={setLangs} options={['am', 'en']} labelFor={(v) => t(`options.language.${v}`)} />
      </VoiceField>
      <VoiceField id={p('issues')} group kind="choice" label={t('partnerReg.issueTypes')}>
        <CheckboxGroup idPrefix={p('issues')} value={issues} onChange={setIssues} options={ISSUE_TYPES} labelFor={(v) => t(`options.issueType.${v}`)} />
      </VoiceField>
      <VoiceField id={p('vol')} group kind="choice" label={t('partnerReg.volunteer')} required>
        <ChoiceRadios idPrefix={p('vol')} value={vol} onChange={setVol} options={[{ value: 'yes', label: t('common.yes') }, { value: 'no', label: t('common.no') }]} />
      </VoiceField>
      {kind === 'org' && text('intake', t('partnerReg.intakeRequirements'), { help: t('partnerReg.intakeHelp'), area: true })}
      <div className="grid gap-6 md:grid-cols-2">
        {text('cname', t('partnerReg.contactName'), { required: true })}
        {text('cemail', t('partnerReg.contactEmail'), { type: 'email', required: true })}
        {text('pass', t('partnerReg.password'), { type: 'password', required: true })}
      </div>
      <VoiceField id={p('doc')} kind="choice" label={t('partnerReg.document')} help={t('partnerReg.documentHelp')} required>
        <label htmlFor={`${p('doc')}-file`} className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input bg-background p-4 text-muted-foreground hover:border-primary">
          <Upload className="size-6" aria-hidden />
          <span>{t('partnerReg.documentHelp')}</span>
          <input id={`${p('doc')}-file`} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="sr-only" />
        </label>
      </VoiceField>
      <div className="flex justify-end">
        <Button type="submit" size="lg">
          {t('partnerReg.submit')}
        </Button>
      </div>
    </form>
  );
}

export default function PartnerRegister() {
  const { t } = useTranslation();
  const [done, setDone] = useState(false);
  return (
    <Layout dataEntry>
      <PageHeader title={t('partnerReg.title')} subtitle={t('partnerReg.subtitle')} actions={<SampleBadge />} />
      <div className="container max-w-4xl">
        <Card>
          <CardContent className="pt-6">
            {done ? (
              <div className="py-8 text-center">
                <CircleCheck className="mx-auto mb-4 size-14 text-success" aria-hidden />
                <h2 className="text-2xl font-light">{t('partnerReg.submittedTitle')}</h2>
                <p className="mt-2 text-muted-foreground">{t('partnerReg.submittedBody')}</p>
                <Button className="mt-6" variant="outline" onClick={() => setDone(false)}>
                  {t('common.back')}
                </Button>
              </div>
            ) : (
              <Tabs defaultValue="org">
                <TabsList className="mb-4 grid w-full grid-cols-2">
                  <TabsTrigger value="org">{t('partnerReg.orgTab')}</TabsTrigger>
                  <TabsTrigger value="ind">{t('partnerReg.indTab')}</TabsTrigger>
                </TabsList>
                <TabsContent value="org">
                  <RegistrationForm kind="org" onDone={() => setDone(true)} />
                </TabsContent>
                <TabsContent value="ind">
                  <RegistrationForm kind="ind" onDone={() => setDone(true)} />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

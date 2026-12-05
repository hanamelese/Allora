import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, CircleCheck, Plus, Sparkles, TriangleAlert, FileText } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Stepper } from '@/components/Stepper';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { CheckboxGroup, ChoiceRadios } from '@/components/form';
import { ProviderCard } from '@/components/ProviderCard';
import { ConsentModal } from '@/components/ConsentModal';
import { ReferralPreview } from '@/components/ReferralPreview';
import { SampleBadge } from '@/components/PrototypeNotice';
import { mockPackage, mockProviders, type MockProvider } from '@/mock/data';

const PURPOSES = ['DOCUMENTATION', 'LEGAL_COMPLAINT', 'PROTECTION_ORDER', 'OTHER'] as const;
const mockIssues = [
  { id: 'mi-1', type: 'PSYCHOLOGICAL', date: '2026-11-20' },
  { id: 'mi-2', type: 'ECONOMIC', date: '2026-10-02' },
];

/** Report wizard (SDS §7.4). UI-only shell with mock data in Phase 1. */
export default function ReportWizard() {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [issueId, setIssueId] = useState<string>('mi-1');
  const [purposes, setPurposes] = useState<string[]>([]);
  const [legal, setLegal] = useState<string>('yes');
  const [urgency, setUrgency] = useState<string>('MEDIUM');
  const [provider, setProvider] = useState<MockProvider | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [aiOk, setAiOk] = useState(true);
  const [version, setVersion] = useState<'ai' | 'structured'>('ai');
  const legalProviders = mockProviders.filter((p) => p.categories.includes('LEGAL'));
  const steps = [t('report.step1'), t('report.step2'), t('report.step3'), t('report.step4'), t('report.step5'), t('report.step6')];
  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const structuredSections = [
    [t('report.sectionSummary'), 'Psychological abuse reported by the survivor (fictional sample).'],
    [t('report.sectionSurvivor'), 'Alias: Hana (fictional) · Region: Addis Ababa · Full name: Withheld by survivor'],
    [t('report.sectionIncident'), 'Ongoing: No · Approximate period: November 2026'],
    [t('report.sectionSupport'), 'Legal complaint; protection order'],
    [t('report.sectionUrgency'), t(`report.urgency${urgency}`)],
    [t('report.sectionStatement'), 'Fictional additional statement.'],
  ];

  return (
    <Layout dataEntry>
      <PageHeader title={t('report.title')} actions={<SampleBadge />} />
      <div className="container max-w-5xl space-y-6">
        <Stepper steps={steps} current={step} />

        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('report.chooseIssue')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ChoiceRadios
                idPrefix="rw-issue"
                value={issueId}
                onChange={setIssueId}
                options={mockIssues.map((i) => ({ value: i.id, label: `${t(`options.issueType.${i.type}`)} · ${i.date}` }))}
              />
              <Button asChild variant="outline">
                <Link to="/dashboard">
                  <Plus aria-hidden />
                  {t('report.addNewIssue')}
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('report.step2')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <VoiceField id="rw-purpose" group kind="choice" label={t('report.purpose')} help={t('report.purposeHelp')}>
                <CheckboxGroup idPrefix="rw-purpose" value={purposes} onChange={setPurposes} options={PURPOSES} labelFor={(v) => t(`report.purpose${v}`)} />
              </VoiceField>
              <VoiceField id="rw-evidence" label={t('report.evidence')} help={t('report.evidenceHelp')}>
                <Textarea {...fieldAria('rw-evidence', t('report.evidenceHelp'))} rows={3} className="min-h-24" />
              </VoiceField>
              <VoiceField id="rw-prev" label={t('report.previousLegalAction')} help={t('report.previousLegalActionHelp')}>
                <Textarea {...fieldAria('rw-prev', t('report.previousLegalActionHelp'))} rows={3} className="min-h-24" />
              </VoiceField>
              <VoiceField id="rw-urgency" group kind="choice" label={t('report.urgency')} help={t('report.urgencyHelp')}>
                <ChoiceRadios idPrefix="rw-urgency" value={urgency} onChange={setUrgency} options={['LOW', 'MEDIUM', 'HIGH'].map((u) => ({ value: u, label: t(`report.urgency${u}`) }))} />
              </VoiceField>
              <VoiceField id="rw-statement" label={t('report.additionalStatement')} help={t('report.additionalStatementHelp')}>
                <Textarea {...fieldAria('rw-statement', t('report.additionalStatementHelp'))} rows={4} />
              </VoiceField>
              <VoiceField id="rw-legal" group kind="choice" label={t('report.requestLegal')} help={t('report.requestLegalHelp')} required>
                <ChoiceRadios idPrefix="rw-legal" value={legal} onChange={setLegal} options={[{ value: 'yes', label: t('common.yes') }, { value: 'no', label: t('common.no') }]} />
              </VoiceField>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <div className="grid gap-5 md:grid-cols-2">
            {legalProviders.map((p) => (
              <ProviderCard
                key={p.id}
                provider={p}
                onConnect={() => {
                  setProvider(p);
                  next();
                }}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle>{t('report.step4')}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setAiOk((v) => !v)}>
                {aiOk ? t('report.simulateAiFail') : t('report.simulateAiOk')}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {!aiOk && (
                <div role="alert" className="space-y-2 rounded-2xl border border-warning/30 bg-warning-soft p-4">
                  <p className="flex items-center gap-2 font-semibold text-warning">
                    <TriangleAlert className="size-5" aria-hidden />
                    {t('report.aiUnavailableTitle')}
                  </p>
                  <p>{t('report.aiUnavailableReason')}</p>
                  <p className="font-medium">{t('report.missing')}</p>
                  <ul className="list-inside list-disc text-muted-foreground">
                    <li>{t('fields.issue.occurredOn.label')}</li>
                    <li>{t('report.purpose')}</li>
                  </ul>
                  <p className="font-semibold">{t('report.submitOwn')}</p>
                </div>
              )}
              <Tabs value={aiOk ? version : 'structured'} onValueChange={(v) => setVersion(v as 'ai' | 'structured')}>
                <TabsList>
                  <TabsTrigger value="ai" disabled={!aiOk}>
                    <Sparkles aria-hidden />
                    {t('report.aiTab')}
                  </TabsTrigger>
                  <TabsTrigger value="structured">
                    <FileText aria-hidden />
                    {t('report.structuredTab')}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="ai">
                  <article className="space-y-3 rounded-2xl border border-accent/30 bg-accent-soft/40 p-5">
                    <h3 className="font-semibold">Legal Referral Brief – {provider?.name ?? '—'}</h3>
                    <p>
                      <span className="font-semibold">{t('report.sectionSummary')}:</span> The survivor (alias, fictional) reports ongoing psychological abuse and requests support with a legal complaint. (Sample AI text.)
                    </p>
                    <p>
                      <span className="font-semibold">{t('report.sectionLegal')}:</span> —
                    </p>
                    <p className="text-sm text-muted-foreground">{t('report.legalDisclaimer')}</p>
                  </article>
                </TabsContent>
                <TabsContent value="structured">
                  <dl className="divide-y divide-border rounded-2xl border border-border">
                    {structuredSections.map(([k, v]) => (
                      <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
                        <dt className="font-semibold text-muted-foreground">{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </TabsContent>
              </Tabs>
              <div className="flex flex-wrap gap-3">
                <Button onClick={next}>{t('report.useThisVersion')}</Button>
                <Button variant="outline" onClick={() => setStep(1)}>
                  {t('report.editInputs')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && provider && (
          <>
            <ReferralPreview fields={mockPackage} submissionMode={provider.submissionMode} onSend={() => setConsentOpen(true)} />
            <ConsentModal
              open={consentOpen}
              providerName={provider.name}
              fields={mockPackage}
              onDecline={() => setConsentOpen(false)}
              onConsent={() => {
                setConsentOpen(false);
                next();
              }}
            />
          </>
        )}

        {step === 5 && (
          <Card className="p-8 text-center">
            <CircleCheck className="mx-auto mb-4 size-14 text-success" aria-hidden />
            <h2 className="text-2xl font-bold">{t('report.sentTitle')}</h2>
            <p className="mt-2 text-muted-foreground">{t('report.sentBody')}</p>
            <Button asChild className="mt-6">
              <Link to="/dashboard">{t('report.toDashboard')}</Link>
            </Button>
          </Card>
        )}

        {step < 5 && (
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="ghost" onClick={back} disabled={step === 0}>
              <ArrowLeft aria-hidden />
              {t('common.back')}
            </Button>
            {step === 1 && legal === 'no' ? (
              <Button asChild variant="secondary">
                <Link to="/dashboard">{t('report.saveDraft')}</Link>
              </Button>
            ) : (
              step < 2 && (
                <Button onClick={next}>
                  {t('common.next')}
                  <ArrowRight aria-hidden />
                </Button>
              )
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

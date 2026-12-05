import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CircleCheck, FileText, Plus, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react';
import type { ReportInput } from '@shared/fields';
import type { BriefOptions, ReferralPackage } from '@shared/referral';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Stepper } from '@/components/Stepper';
import { ChoiceRadios } from '@/components/form';
import { ProviderCard } from '@/components/ProviderCard';
import { ProviderFilters, emptyProviderFilters, type ProviderFilterValues } from '@/components/ProviderFilters';
import { ConsentModal } from '@/components/ConsentModal';
import { ReferralPreview } from '@/components/ReferralPreview';
import { AiBriefView, StructuredBriefView } from '@/components/BriefView';
import { IssueForm, issueDefaults } from '@/components/forms/IssueForm';
import { ReportForm, reportDefaults } from '@/components/forms/ReportForm';
import { FullPageLoader } from '@/components/Guards';
import { useToast } from '@/components/Toast';
import { ApiError } from '@/lib/api';
import {
  useCreateIssue, useCreateReferral, useGenerateBriefs, useIssues, usePreviewReferral, useProviders, useReport, useSaveReport,
} from '@/lib/queries';
import type { ProviderListing } from '@/lib/types';

type Version = 'AI_ENHANCED' | 'STRUCTURED_ORIGINAL';
const sameKeys = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** Confidential GBV Reporting wizard (SDS §7.4). */
export default function ReportWizard() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const resumeId = params.get('reportId');

  const issuesQ = useIssues();
  const reportQ = useReport(resumeId);
  const createIssue = useCreateIssue();
  const saveReport = useSaveReport();
  const generate = useGenerateBriefs();
  const preview = usePreviewReferral();
  const createReferral = useCreateReferral();

  const [step, setStep] = useState(0);
  const [issueId, setIssueId] = useState('');
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [reportId, setReportId] = useState<string | null>(resumeId);
  const [filters, setFilters] = useState<ProviderFilterValues>(emptyProviderFilters);
  const [provider, setProvider] = useState<ProviderListing | null>(null);
  const [briefs, setBriefs] = useState<BriefOptions | null>(null);
  const [tab, setTab] = useState<Version>('AI_ENHANCED');
  const [version, setVersion] = useState<Version | null>(null);
  const [fieldsShared, setFieldsShared] = useState<string[]>([]);
  const [pkg, setPkg] = useState<ReferralPackage | null>(null);
  const [wordingVersion, setWordingVersion] = useState('');
  const [consentOpen, setConsentOpen] = useState(false);
  const [sentMode, setSentMode] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);

  const activeIssues = useMemo(() => (issuesQ.data ?? []).filter((i) => i.status === 'ACTIVE'), [issuesQ.data]);
  const report = reportQ.data ?? null;
  const savedReport = !reportId ? null : saveReport.data?.id === reportId ? saveReport.data : report?.id === reportId ? report : null;

  // Resume a saved report from My Dashboard.
  useEffect(() => {
    if (!resumeId || resumed || !report) return;
    setIssueId(report.issueId);
    setStep(report.status === 'REFERRED' ? 2 : 1);
    setResumed(true);
  }, [resumeId, resumed, report]);

  useEffect(() => {
    if (!issueId && activeIssues.length > 0 && !resumeId) setIssueId(activeIssues[0].id);
  }, [activeIssues, issueId, resumeId]);

  const providersQ = useProviders({ category: 'LEGAL', region: filters.region, language: filters.language, openNow: filters.openNow ? 'true' : '' }, step === 2);
  const providers = (providersQ.data ?? []).filter((p) => !filters.volunteer || p.isVolunteer);

  const steps = [t('report.step1'), t('report.step2'), t('report.step3'), t('report.step4'), t('report.step5'), t('report.step6')];
  const fail = (e: unknown) => toast(e instanceof ApiError ? t(`errors.api.${e.code}`, { defaultValue: t('common.errorGeneric') }) : t('common.errorGeneric'), 'error');

  if (issuesQ.isLoading || (resumeId && reportQ.isLoading)) return <FullPageLoader />;

  // ----- actions -----
  const onSaveDetails = (values: ReportInput) => {
    saveReport.mutate(
      { ...values, id: reportId },
      {
        onSuccess: (r) => {
          setReportId(r.id);
          if (!r.legalSupportRequested) {
            toast(t('report.draftSaved'), 'success');
            navigate('/dashboard?tab=reports');
          } else {
            setStep(2);
          }
        },
        onError: fail,
      },
    );
  };

  const runBriefs = (p: ProviderListing, shared?: string[]) => {
    if (!reportId) return;
    setBriefs(null);
    setVersion(null);
    generate.mutate(
      { reportId, providerId: p.id, fieldsShared: shared },
      {
        onSuccess: (b) => {
          setBriefs(b);
          setFieldsShared(b.fieldsShared);
          setTab(b.aiEnhanced.status === 'COMPLETED' ? 'AI_ENHANCED' : 'STRUCTURED_ORIGINAL');
        },
        onError: fail,
      },
    );
  };

  const runPreview = (shared: string[]) => {
    if (!provider || !reportId) return;
    preview.mutate(
      { providerId: provider.id, category: 'LEGAL', issueId, reportId, fieldsShared: shared },
      {
        onSuccess: (r) => {
          setPkg(r.package);
          setWordingVersion(r.wordingVersion);
        },
        onError: fail,
      },
    );
  };

  const chooseVersion = (v: Version) => {
    setPkg(null);
    setVersion(v);
    setStep(4);
    runPreview(fieldsShared);
  };

  const toggleField = (key: string, share: boolean) => {
    const next = share ? [...fieldsShared, key] : fieldsShared.filter((k) => k !== key);
    setFieldsShared(next);
    runPreview(next);
  };

  // The AI brief was written from a specific set of fields; any change means it must be regenerated.
  const aiStale = version === 'AI_ENHANCED' && !!briefs && !sameKeys(fieldsShared, briefs.fieldsShared);

  const send = () => {
    if (!provider || !reportId || !briefs || !version) return;
    createReferral.mutate(
      {
        providerId: provider.id,
        category: 'LEGAL',
        issueId,
        reportId,
        fieldsShared,
        wordingVersion,
        consent: true,
        briefVersion: version,
        ...(version === 'AI_ENHANCED' ? { aiBrief: briefs.aiEnhanced, briefToken: briefs.briefToken ?? undefined } : {}),
      },
      {
        onSuccess: (r) => {
          setConsentOpen(false);
          setSentMode(r.submissionMode);
          setStep(5);
        },
        onError: (e) => {
          setConsentOpen(false);
          if (e instanceof ApiError && e.code === 'BRIEF_STALE') {
            toast(t('report.briefStale'), 'error');
            setStep(3);
            runBriefs(provider, fieldsShared);
          } else fail(e);
        },
      },
    );
  };

  const ai = briefs?.aiEnhanced;
  const aiOk = ai?.status === 'COMPLETED';

  return (
    <Layout dataEntry>
      <PageHeader title={t('report.title')} back={{ to: '/services', label: t('common.backToServices') }} />
      <div className="container max-w-5xl space-y-6">
        <Stepper steps={steps} current={step} />

        {/* Step 1: choose the Case Issue (or add a new one) */}
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('report.chooseIssue')}</CardTitle>
              <CardDescription>{t('report.reuseNote')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {activeIssues.length > 0 ? (
                <ChoiceRadios
                  idPrefix="rw-issue"
                  value={issueId}
                  onChange={setIssueId}
                  options={activeIssues.map((i) => ({
                    value: i.id,
                    label: `${t(`options.issueType.${i.issueType}`)} · ${new Date(i.createdAt).toLocaleDateString(i18n.language)}`,
                  }))}
                />
              ) : (
                !showIssueForm && <p className="text-muted-foreground">{t('report.noIssues')}</p>
              )}
              {showIssueForm ? (
                <div className="rounded-3xl border-[1.5px] border-border/80 p-5">
                  <IssueForm
                    defaults={issueDefaults()}
                    submitLabel={t('common.save')}
                    saving={createIssue.isPending}
                    onCancel={() => setShowIssueForm(false)}
                    onSubmit={(v) =>
                      createIssue.mutate(v, {
                        onSuccess: (issue) => {
                          setIssueId(issue.id);
                          setShowIssueForm(false);
                        },
                        onError: fail,
                      })
                    }
                  />
                </div>
              ) : (
                <Button variant="outline" onClick={() => setShowIssueForm(true)}>
                  <Plus aria-hidden />
                  {t('report.addNewIssue')}
                </Button>
              )}
              {!showIssueForm && (
                <div className="flex justify-end">
                  <Button
                    disabled={!issueId}
                    onClick={() => {
                      if (report && report.issueId !== issueId) setReportId(null);
                      setStep(1);
                    }}
                  >
                    {t('common.next')}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: report details */}
        {step === 1 && issueId && (
          <Card>
            <CardHeader>
              <CardTitle>{t('report.step2')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ReportForm
                key={`${issueId}-${reportId ?? 'new'}`}
                defaults={reportDefaults(issueId, savedReport)}
                saving={saveReport.isPending}
                onSubmit={onSaveDetails}
                onBack={() => setStep(0)}
              />
            </CardContent>
          </Card>
        )}

        {/* Step 3: choose a legal-aid organization (VERIFIED LEGAL providers only) */}
        {step === 2 && (
          <div className="space-y-5">
            <ProviderFilters value={filters} onChange={setFilters} />
            {providersQ.isLoading ? (
              <p className="text-muted-foreground">{t('common.loading')}</p>
            ) : providers.length === 0 ? (
              <p className="text-muted-foreground">{t('connect.noResults')}</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {providers.map((p, idx) => (
                  <ProviderCard
                    key={p.id}
                    corner={idx % 2 === 0 ? 'tl' : 'br'}
                    provider={p}
                    connectLabel={t('report.chooseProvider')}
                    onConnect={() => {
                      setProvider(p);
                      setStep(3);
                      runBriefs(p);
                    }}
                  />
                ))}
              </div>
            )}
            {report?.status !== 'REFERRED' && (
              <Button variant="ghost" onClick={() => setStep(1)}>
                <ArrowLeft aria-hidden />
                {t('common.back')}
              </Button>
            )}
          </div>
        )}

        {/* Step 4: referral document (Brief Service) */}
        {step === 3 && provider && (
          <Card>
            <CardHeader>
              <CardTitle>{t('report.step4')}</CardTitle>
              <CardDescription>{t('report.documentFor', { provider: provider.name })}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {generate.isPending || !briefs ? (
                <p role="status" className="flex items-center gap-2 text-muted-foreground">
                  <RefreshCw className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  {t('report.preparing')}
                </p>
              ) : (
                <>
                  {!aiOk && ai && (
                    <div role="alert" className="space-y-2 rounded-3xl border-[1.5px] border-warning/30 bg-warning-soft p-4">
                      <p className="flex items-center gap-2 font-semibold text-warning">
                        <TriangleAlert className="size-5" aria-hidden />
                        {t('report.aiUnavailableTitle')}
                      </p>
                      <p>
                        {ai.status === 'INSUFFICIENT_INFORMATION'
                          ? t('report.aiInsufficient')
                          : ai.reason === 'AI_UNAVAILABLE'
                            ? t('report.aiNotConfigured')
                            : t('report.aiFailed')}
                      </p>
                      {ai.status === 'INSUFFICIENT_INFORMATION' && ai.reason && <p lang={ai.language}>{ai.reason}</p>}
                      {ai.missingInformation.length > 0 && (
                        <>
                          <p className="font-medium">{t('report.missing')}</p>
                          <ul lang={ai.language} className="list-inside list-disc">
                            {ai.missingInformation.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        </>
                      )}
                      <p className="pt-1 font-semibold">{t('report.submitOwn')}</p>
                      <div className="flex flex-wrap gap-3">
                        <Button onClick={() => chooseVersion('STRUCTURED_ORIGINAL')}>{t('report.submitOwnYes')}</Button>
                        <Button variant="outline" onClick={() => setStep(1)}>
                          {t('report.editInputs')}
                        </Button>
                      </div>
                    </div>
                  )}
                  <Tabs value={tab} onValueChange={(v) => setTab(v as Version)}>
                    <TabsList>
                      <TabsTrigger value="AI_ENHANCED" disabled={!aiOk}>
                        <Sparkles aria-hidden />
                        {t('report.aiTab')}
                      </TabsTrigger>
                      <TabsTrigger value="STRUCTURED_ORIGINAL">
                        <FileText aria-hidden />
                        {t('report.structuredTab')}
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="AI_ENHANCED">
                      {aiOk && ai && <AiBriefView ai={ai} fields={briefs.fields} structured={briefs.structuredOriginal} audience="survivor" />}
                    </TabsContent>
                    <TabsContent value="STRUCTURED_ORIGINAL">
                      <StructuredBriefView structured={briefs.structuredOriginal} fields={briefs.fields} audience="survivor" providerName={provider.name} />
                    </TabsContent>
                  </Tabs>
                  {aiOk && <p className="text-sm text-muted-foreground">{t('report.aiReadOnly')}</p>}
                  <div className="flex flex-wrap gap-3">
                    {(aiOk || tab === 'STRUCTURED_ORIGINAL') && (
                      <Button onClick={() => chooseVersion(tab)}>
                        {tab === 'AI_ENHANCED' ? t('report.useAi') : t('report.useStructured')}
                      </Button>
                    )}
                    <Button variant="outline" onClick={() => setStep(1)}>
                      {t('report.editInputs')}
                    </Button>
                    <Button variant="ghost" onClick={() => runBriefs(provider, fieldsShared)}>
                      <RefreshCw aria-hidden />
                      {t('report.regenerate')}
                    </Button>
                  </div>
                </>
              )}
              <Button variant="ghost" onClick={() => setStep(2)}>
                <ArrowLeft aria-hidden />
                {t('report.otherProvider')}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 5: review and consent */}
        {step === 4 && provider && briefs && version && (
          <div className="space-y-5">
            {!pkg ? (
              <p className="text-muted-foreground">{t('common.loading')}</p>
            ) : (
              <ReferralPreview
                fields={pkg.fields}
                submissionMode={pkg.submissionMode}
                onToggle={toggleField}
                onSend={() => setConsentOpen(true)}
                sendDisabled={aiStale || preview.isPending}
              >
                <div className="space-y-2">
                  <h3 className="font-heading text-lg font-medium">{t('report.chosenDocument')}</h3>
                  {aiStale ? (
                    <div role="alert" className="space-y-3 rounded-3xl border-[1.5px] border-warning/30 bg-warning-soft p-4">
                      <p>{t('report.aiStaleNotice')}</p>
                      <div className="flex flex-wrap gap-3">
                        <Button
                          variant="ai"
                          onClick={() => {
                            setStep(3);
                            runBriefs(provider, fieldsShared);
                          }}
                        >
                          <RefreshCw aria-hidden />
                          {t('report.regenerate')}
                        </Button>
                        <Button variant="outline" onClick={() => setVersion('STRUCTURED_ORIGINAL')}>
                          {t('report.useStructured')}
                        </Button>
                      </div>
                    </div>
                  ) : version === 'AI_ENHANCED' && briefs.aiEnhanced.status === 'COMPLETED' ? (
                    <AiBriefView ai={briefs.aiEnhanced} fields={pkg.fields} structured={briefs.structuredOriginal} audience="survivor" />
                  ) : (
                    <StructuredBriefView structured={briefs.structuredOriginal} fields={pkg.fields} audience="survivor" providerName={provider.name} />
                  )}
                </div>
              </ReferralPreview>
            )}
            <Button variant="ghost" onClick={() => setStep(3)}>
              <ArrowLeft aria-hidden />
              {t('common.back')}
            </Button>
            {pkg && (
              <ConsentModal
                open={consentOpen}
                providerName={provider.name}
                fields={pkg.fields}
                busy={createReferral.isPending}
                onDecline={() => setConsentOpen(false)}
                onConsent={send}
              />
            )}
          </div>
        )}

        {/* Step 6: sent */}
        {step === 5 && (
          <Card className="p-8 text-center">
            <CircleCheck className="mx-auto mb-4 size-14 text-success" aria-hidden />
            <h2 className="text-2xl font-light">{sentMode === 'MANUAL' ? t('report.sentManualTitle') : t('report.sentTitle')}</h2>
            <p className="mt-2 text-muted-foreground">{sentMode === 'MANUAL' ? t('report.sentManualBody') : t('report.sentBody')}</p>
            <Button asChild className="mt-6">
              <Link to="/dashboard?tab=referrals">{t('report.toDashboard')}</Link>
            </Button>
          </Card>
        )}
      </div>
    </Layout>
  );
}

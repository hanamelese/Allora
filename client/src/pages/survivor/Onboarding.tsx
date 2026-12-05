import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CircleCheck, Plus } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Stepper } from '@/components/Stepper';
import { ProfileForm, profileDefaults } from '@/components/forms/ProfileForm';
import { IssueForm, issueDefaults } from '@/components/forms/IssueForm';
import { IssueSummary, ProfileSummary } from '@/components/Summaries';
import { FullPageLoader } from '@/components/Guards';
import { useToast } from '@/components/Toast';
import { useCreateIssue, useIssues, useMe, useProfile, useSaveProfile } from '@/lib/queries';
import { ApiError } from '@/lib/api';

export default function Onboarding() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: me } = useMe();
  const profileQ = useProfile();
  const issuesQ = useIssues();
  const saveProfile = useSaveProfile();
  const createIssue = useCreateIssue();
  const [step, setStep] = useState<number | null>(null);
  const [showIssueForm, setShowIssueForm] = useState(true);
  const [formKey, setFormKey] = useState(0);
  const [aliasError, setAliasError] = useState<string | null>(null);

  // Resume where she left off.
  useEffect(() => {
    if (step !== null || !profileQ.data || !issuesQ.data) return;
    const hasIssues = issuesQ.data.length > 0;
    setShowIssueForm(!hasIssues);
    setStep(!profileQ.data.region ? 0 : hasIssues ? 2 : 1);
  }, [profileQ.data, issuesQ.data, step]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  if (!me || !profileQ.data || !issuesQ.data || step === null) return <FullPageLoader />;

  const issues = issuesQ.data.filter((i) => i.status === 'ACTIVE');
  const steps = [t('onboarding.stepProfile'), t('onboarding.stepIssue'), t('onboarding.stepReview')];

  return (
    <Layout dataEntry>
      <PageHeader title={t('onboarding.title')} />
      <div className="container max-w-4xl space-y-6">
        <Stepper steps={steps} current={step} />
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
            {step === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{t('onboarding.stepProfile')}</CardTitle>
                  <p className="text-muted-foreground">{t('onboarding.profileIntro')}</p>
                </CardHeader>
                <CardContent>
                  <ProfileForm
                    defaults={profileDefaults(profileQ.data, me.alias, me.preferredLanguage)}
                    submitLabel={t('common.next')}
                    saving={saveProfile.isPending}
                    serverError={aliasError}
                    onSubmit={(v) => {
                      setAliasError(null);
                      saveProfile.mutate(v, {
                        onSuccess: (p) => {
                          i18n.changeLanguage(p.preferredLanguage);
                          setStep(1);
                        },
                        onError: (err) =>
                          err instanceof ApiError && err.code === 'ALIAS_TAKEN' ? setAliasError(t('auth.aliasTaken')) : toast(t('common.errorGeneric'), 'error'),
                      });
                    }}
                  />
                </CardContent>
              </Card>
            )}

            {step === 1 && (
              <div className="space-y-5">
                {issues.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>{t('onboarding.savedIssues')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {issues.map((i) => (
                          <li key={i.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3">
                            <CircleCheck className="size-5 text-success" aria-hidden />
                            <span className="font-semibold">{t(`options.issueType.${i.issueType}`)}</span>
                            {i.isOngoing && <Badge variant="rose">{t('dashboard.ongoing')}</Badge>}
                            <span className="text-sm text-muted-foreground">{t('dashboard.recorded', { date: new Date(i.createdAt).toLocaleDateString(i18n.language) })}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {showIssueForm ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-2xl">{t('onboarding.stepIssue')}</CardTitle>
                      <p className="text-muted-foreground">{t('onboarding.issueIntro')}</p>
                    </CardHeader>
                    <CardContent>
                      <IssueForm
                        key={formKey}
                        defaults={issueDefaults()}
                        submitLabel={t('onboarding.saveIssue')}
                        saving={createIssue.isPending}
                        onCancel={issues.length > 0 ? () => setShowIssueForm(false) : undefined}
                        onSubmit={(v) =>
                          createIssue.mutate(v, {
                            onSuccess: () => {
                              toast(t('onboarding.issueSaved'));
                              setShowIssueForm(false);
                              setFormKey((k) => k + 1);
                            },
                            onError: () => toast(t('common.errorGeneric'), 'error'),
                          })
                        }
                      />
                    </CardContent>
                  </Card>
                ) : (
                  <Button variant="outline" onClick={() => setShowIssueForm(true)}>
                    <Plus aria-hidden />
                    {t('onboarding.addAnother')}
                  </Button>
                )}

                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="ghost" onClick={() => setStep(0)}>
                    <ArrowLeft aria-hidden />
                    {t('common.back')}
                  </Button>
                  <Button size="lg" disabled={issues.length === 0} onClick={() => setStep(2)}>
                    {t('common.next')}
                    <ArrowRight aria-hidden />
                  </Button>
                </div>
                {issues.length === 0 && <p className="text-right text-sm text-muted-foreground">{t('onboarding.needIssue')}</p>}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <p className="text-lg text-muted-foreground">{t('onboarding.reviewIntro')}</p>
                <Card>
                  <CardHeader className="flex-row items-center justify-between">
                    <CardTitle>{t('onboarding.stepProfile')}</CardTitle>
                    <Button variant="link" onClick={() => setStep(0)}>
                      {t('common.edit')}
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <ProfileSummary profile={profileQ.data} />
                  </CardContent>
                </Card>
                {issues.map((i, idx) => (
                  <Card key={i.id}>
                    <CardHeader className="flex-row items-center justify-between">
                      <CardTitle>
                        {t('onboarding.stepIssue')} {issues.length > 1 ? idx + 1 : ''}
                      </CardTitle>
                      <Button variant="link" onClick={() => setStep(1)}>
                        {t('common.edit')}
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <IssueSummary issue={i} />
                    </CardContent>
                  </Card>
                ))}
                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    <ArrowLeft aria-hidden />
                    {t('common.back')}
                  </Button>
                  <Button size="lg" onClick={() => navigate('/services')}>
                    {t('onboarding.finish')}
                    <ArrowRight aria-hidden />
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
}

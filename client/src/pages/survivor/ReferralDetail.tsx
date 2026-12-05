import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PackageView } from '@/components/PackageView';
import { StoredBriefView } from '@/components/BriefView';
import { WithdrawButton } from '@/components/WithdrawDialog';
import { FullPageLoader } from '@/components/Guards';
import { useReferral } from '@/lib/queries';

/** Referral detail for the survivor: status, partner responses, what was shared, withdrawal. */
export default function ReferralDetail() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { data: ref, isLoading, isError } = useReferral(id);
  const when = (d: string) => new Date(d).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' });

  if (isLoading) return <FullPageLoader />;

  return (
    <Layout>
      <PageHeader title={t('referralDetail.title')} />
      <div className="container max-w-3xl space-y-5">
        {isError || !ref ? (
          <Card className="p-6">
            <p>{t('referralDetail.notFound')}</p>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader>
                <p className="text-sm text-muted-foreground">{t('referralDetail.sentTo')}</p>
                <CardTitle className="text-xl">{ref.provider.name}</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Badge>{t(`options.serviceCategory.${ref.category}`)}</Badge>
                  <Badge variant={ref.status === 'WITHDRAWN' ? 'muted' : 'ai'}>
                    {t('referralDetail.status')}: {t(`referralStatus.${ref.status}`)}
                  </Badge>
                  <Badge variant="outline">{t(`preview.modeShort${ref.submissionMode}`)}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="mb-3 font-medium">{t('referralDetail.timeline')}</h3>
                <ol className="space-y-4 border-l-2 border-primary/20 pl-5">
                  {ref.updates.map((u, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[1.6rem] top-1.5 size-3 rounded-full bg-primary" aria-hidden />
                      <p className="font-semibold">{t(`referralStatus.${u.status}`)}</p>
                      <p className="text-sm text-muted-foreground">{when(u.createdAt)}</p>
                      {u.messageToSurvivor && (
                        <p className="mt-1 whitespace-pre-line rounded-2xl bg-muted/60 px-3 py-2">
                          <span className="sr-only">{t('referralDetail.messageFrom', { provider: ref.provider.name })}: </span>
                          {u.messageToSurvivor}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('referralDetail.shared')}</CardTitle>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ShieldCheck className="size-4" aria-hidden />
                  {ref.consent.status === 'WITHDRAWN' && ref.consent.withdrawnAt
                    ? t('referralDetail.consentWithdrawnOn', { date: when(ref.consent.withdrawnAt) })
                    : t('referralDetail.consentGivenOn', { date: when(ref.consent.grantedAt) })}
                </p>
              </CardHeader>
              <CardContent>
                <PackageView fields={ref.package.fields} audience="survivor" />
              </CardContent>
            </Card>

            {ref.package.brief && (
              <StoredBriefView brief={ref.package.brief} fields={ref.package.fields} audience="survivor" providerName={ref.provider.name} />
            )}

            {ref.status !== 'WITHDRAWN' && (
              <Card className="space-y-3 p-5">
                <p className="text-muted-foreground">{t('referralDetail.withdrawNote')}</p>
                <WithdrawButton referralId={ref.id} providerName={ref.provider.name} />
              </Card>
            )}
          </>
        )}
        <Button asChild variant="ghost">
          <Link to="/dashboard?tab=referrals">
            <ArrowLeft aria-hidden />
            {t('dashboard.title')}
          </Link>
        </Button>
      </div>
    </Layout>
  );
}

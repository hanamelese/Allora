import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Ban } from 'lucide-react';
import { PARTNER_ACTIONS } from '@shared/fields';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { PackageView } from '@/components/PackageView';
import { StoredBriefView } from '@/components/BriefView';
import { FullPageLoader } from '@/components/Guards';
import { useToast } from '@/components/Toast';
import { useMe, usePartnerReferral, usePartnerStatus } from '@/lib/queries';
import { ApiError } from '@/lib/api';

/** Partner referral detail (SDS §7.6): only the consented package (and the brief when LEGAL). */
export default function PartnerReferralDetail() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { id } = useParams();
  const { data: me } = useMe();
  const { data: ref, isLoading, isError, refetch } = usePartnerReferral(id);
  const update = usePartnerStatus();
  const [message, setMessage] = useState('');

  if (isLoading) return <FullPageLoader />;

  const act = (status: string) =>
    update.mutate(
      { id: id!, status, messageToSurvivor: message.trim() || null },
      {
        onSuccess: () => {
          setMessage('');
          toast(t('partner.statusUpdated'), 'success');
          refetch();
        },
        onError: (e) => {
          toast(e instanceof ApiError && e.code === 'REFERRAL_WITHDRAWN' ? t('partner.withdrawnBody') : t('common.errorGeneric'), 'error');
          refetch();
        },
      },
    );

  return (
    <Layout dataEntry>
      <PageHeader title={t('partner.detailTitle')} />
      <div className="container max-w-4xl space-y-5">
        <Button asChild variant="ghost">
          <Link to="/partner">
            <ArrowLeft aria-hidden />
            {t('partner.inboxTitle')}
          </Link>
        </Button>
        {isError || !ref ? (
          <Card className="p-6">{t('referralDetail.notFound')}</Card>
        ) : ref.withdrawn || !ref.package ? (
          <Card className="flex items-start gap-3 p-6">
            <Ban className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <h2 className="text-lg font-medium">{t('partner.withdrawn')}</h2>
              <p className="text-muted-foreground">{t('partner.withdrawnBody')}</p>
            </div>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>{t('partner.package')}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {t(`options.serviceCategory.${ref.category}`)} · {t('partner.received', { date: new Date(ref.createdAt).toLocaleDateString(i18n.language) })}
                  </p>
                </div>
                <Badge>{t(`partner.status.${ref.status}`)}</Badge>
              </CardHeader>
              <CardContent>
                <PackageView fields={ref.package.fields} audience="partner" />
              </CardContent>
            </Card>
            {ref.package.brief && (
              <section aria-labelledby="brief-title" className="space-y-2">
                <h2 id="brief-title" className="font-heading text-xl font-medium">
                  {t('partner.brief')}
                </h2>
                <StoredBriefView brief={ref.package.brief} fields={ref.package.fields} audience="partner" providerName={me?.provider?.name ?? ''} />
              </section>
            )}
            <Card>
              <CardHeader>
                <CardTitle>{t('partner.actions')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {ref.status === 'CLOSED' ? (
                  <p className="text-muted-foreground">{t('partner.closedNote')}</p>
                ) : (
                  <>
                    <VoiceField id="pr-msg" label={t('partner.message')} help={t('partner.messageHelp')}>
                      <Textarea {...fieldAria('pr-msg', t('partner.messageHelp'))} rows={3} className="min-h-24" maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
                    </VoiceField>
                    <div className="flex flex-wrap gap-2">
                      {PARTNER_ACTIONS.map((a) => (
                        <Button key={a} variant={a === 'SUPPORT_ARRANGED' ? 'default' : 'outline'} size="sm" disabled={update.isPending || ref.status === a} onClick={() => act(a)}>
                          {t(`partner.mark${a}`)}
                        </Button>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}

import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Ban } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { VoiceField, fieldAria } from '@/components/VoiceField';
import { SummaryList } from '@/components/Summaries';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useToast } from '@/components/Toast';
import { mockPackage, mockPartnerReferrals } from '@/mock/data';

const ACTIONS = ['RECEIVED', 'IN_REVIEW', 'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED'] as const;

/** Partner referral detail (SDS §7.6). UI-only shell with mock data in Phase 1. */
export default function PartnerReferralDetail() {
  const { t } = useTranslation();
  const toast = useToast();
  const { id } = useParams();
  const ref = mockPartnerReferrals.find((r) => r.id === id) ?? mockPartnerReferrals[0];
  const withdrawn = ref.status === 'WITHDRAWN';

  return (
    <Layout dataEntry>
      <PageHeader title={t('partner.detailTitle')} actions={<SampleBadge />} />
      <div className="container max-w-4xl space-y-5">
        <Button asChild variant="ghost">
          <Link to="/partner">
            <ArrowLeft aria-hidden />
            {t('partner.inboxTitle')}
          </Link>
        </Button>
        {withdrawn ? (
          <Card className="flex items-start gap-3 p-6">
            <Ban className="size-6 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <h2 className="text-lg font-semibold">{t('partner.withdrawn')}</h2>
              <p className="text-muted-foreground">{t('partner.withdrawnBody')}</p>
            </div>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
                <CardTitle>{t('partner.package')}</CardTitle>
                <Badge>{t(`referralStatus.${ref.status}`)}</Badge>
              </CardHeader>
              <CardContent>
                <SummaryList rows={mockPackage.map((f) => ({ label: f.label, value: f.withheld ? null : f.value, withheld: f.withheld }))} />
              </CardContent>
            </Card>
            {ref.category === 'LEGAL' && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('partner.brief')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p>
                    <span className="font-semibold">{t('report.sectionSummary')}:</span> Fictional structured summary for the prototype preview.
                  </p>
                  <p className="text-sm text-muted-foreground">{t('report.legalDisclaimer')}</p>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader>
                <CardTitle>{t('partner.actions')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <VoiceField id="pr-msg" label={t('partner.message')} help={t('partner.messageHelp')}>
                  <Textarea {...fieldAria('pr-msg', t('partner.messageHelp'))} rows={3} className="min-h-24" />
                </VoiceField>
                <div className="flex flex-wrap gap-2">
                  {ACTIONS.map((a) => (
                    <Button key={a} variant={a === 'SUPPORT_ARRANGED' ? 'default' : 'outline'} size="sm" onClick={() => toast(t('common.laterPhase'), 'info')}>
                      {t(`partner.mark${a}`)}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}

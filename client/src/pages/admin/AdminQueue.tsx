import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, FileText, PackageCheck, User } from 'lucide-react';
import { Layout, PageHeader } from '@/components/Layout';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ChoiceRadios } from '@/components/form';
import { SampleBadge } from '@/components/PrototypeNotice';
import { useToast } from '@/components/Toast';
import { mockApplications } from '@/mock/data';

/** Admin verification queue (SDS §7.6). UI-only shell with mock data in Phase 1. */
export default function AdminQueue() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [modes, setModes] = useState<Record<string, string>>({});
  const later = () => toast(t('common.laterPhase'), 'info');
  return (
    <Layout>
      <PageHeader
        title={t('admin.queueTitle')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SampleBadge />
            <Button asChild variant="outline">
              <Link to="/admin/manual-referrals">
                <PackageCheck aria-hidden />
                {t('admin.manualTitle')}
              </Link>
            </Button>
          </div>
        }
      />
      <div className="container grid gap-5 lg:grid-cols-2">
        {mockApplications.map((a) => (
          <Card key={a.id}>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">
                  {a.type === 'ORGANIZATION' ? <Building2 aria-hidden /> : <User aria-hidden />}
                  {t(`options.providerType.${a.type}`)}
                </Badge>
                <Badge variant="warning">PENDING</Badge>
              </div>
              <CardTitle>{a.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {a.categories.map((c) => t(`options.serviceCategory.${c}`)).join(', ')} · {a.city} ·{' '}
                {t('admin.submitted', { date: new Date(a.submittedAt).toLocaleDateString(i18n.language) })}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-4 py-3">
                <span className="flex items-center gap-2">
                  <FileText className="size-5 text-muted-foreground" aria-hidden />
                  <span className="text-sm">
                    <span className="sr-only">{t('admin.document')}: </span>
                    {a.document}
                  </span>
                </span>
                <Button size="sm" variant="link" onClick={later}>
                  {t('admin.viewDocument')}
                </Button>
              </div>
              <div className="flex items-center gap-3">
                <Checkbox id={`agr-${a.id}`} />
                <Label htmlFor={`agr-${a.id}`} className="font-normal">
                  {t('admin.agreementRecorded')}
                </Label>
              </div>
              <fieldset>
                <legend className="mb-2 font-semibold">{t('admin.submissionMode')}</legend>
                <ChoiceRadios
                  idPrefix={`mode-${a.id}`}
                  value={modes[a.id] ?? 'PARTNER_DASHBOARD'}
                  onChange={(v) => setModes((m) => ({ ...m, [a.id]: v }))}
                  options={[
                    { value: 'PARTNER_DASHBOARD', label: t('topbar.partnerArea') },
                    { value: 'MANUAL', label: t('admin.manualTitle') },
                  ]}
                />
              </fieldset>
              <div className="space-y-1.5">
                <Label htmlFor={`reason-${a.id}`}>{t('admin.rejectReason')}</Label>
                <Textarea id={`reason-${a.id}`} rows={2} className="min-h-20" />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={later}>{t('admin.approve')}</Button>
              <Button variant="dangerOutline" onClick={later}>
                {t('admin.reject')}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </Layout>
  );
}

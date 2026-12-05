import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { PackageField } from '@shared/referral';
import { packageLabel } from '@/components/PackageView';

/** Consent modal (SDS §7.5.4, §7.7). Nothing preselected: two explicit buttons. */
export function ConsentModal({
  open,
  providerName,
  fields,
  onConsent,
  onDecline,
  busy,
}: {
  open: boolean;
  providerName: string;
  fields: PackageField[];
  onConsent: () => void;
  onDecline: () => void;
  busy?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDecline()}>
      <DialogContent closeLabel={t('common.close')}>
        <DialogHeader>
          <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-accent to-primary text-white shadow-soft">
            <ShieldCheck className="size-6" aria-hidden />
          </span>
          <DialogTitle>{t('consent.title', { provider: providerName })}</DialogTitle>
          <DialogDescription>{t('consent.rights')}</DialogDescription>
        </DialogHeader>
        <dl className="space-y-3">
          <div>
            <dt className="font-semibold">{t('consent.who')}</dt>
            <dd className="text-muted-foreground">{providerName}</dd>
          </div>
          <div>
            <dt className="font-semibold">{t('consent.what')}</dt>
            <dd>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {fields.filter((f) => f.state === 'SHARED').map((f) => (
                  <li key={f.key} className="rounded-full bg-muted px-3 py-0.5 text-sm">
                    {packageLabel(t, f.key)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t('consent.why')}</dt>
            <dd className="text-muted-foreground">{t('consent.whyText')}</dd>
          </div>
        </dl>
        <DialogFooter>
          <Button variant="outline" onClick={onDecline}>
            {t('consent.decline')}
          </Button>
          <Button onClick={onConsent} disabled={busy}>
            {busy ? t('common.saving') : t('consent.agree')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

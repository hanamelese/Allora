import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { PackageField } from '@shared/referral';
import { packageLabel, PackageValue } from '@/components/PackageView';

/**
 * Referral Package preview (SDS §7.4 step 5, §7.5.5): the exact content that will be sent.
 * Withheld fields show "Withheld by you"; optional shared fields can be unticked.
 */
export function ReferralPreview({
  fields,
  submissionMode,
  onToggle,
  onSend,
  sendDisabled,
  children,
}: {
  fields: PackageField[];
  submissionMode: 'PARTNER_DASHBOARD' | 'MANUAL';
  /** Untick or re-tick an optional field. */
  onToggle: (key: string, share: boolean) => void;
  onSend: () => void;
  sendDisabled?: boolean;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('preview.title')}</CardTitle>
        <CardDescription>{t('preview.intro')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="divide-y divide-border rounded-3xl border-[1.5px] border-border/80">
          {fields.map((f) => {
            const untickable = f.optional && f.state !== 'WITHHELD';
            const id = `pkg-${f.key}`;
            return (
              <li key={f.key} className="flex items-start gap-3 px-4 py-3">
                {untickable ? (
                  <Checkbox
                    id={id}
                    checked={f.state === 'SHARED'}
                    onCheckedChange={(c) => onToggle(f.key, c === true)}
                    className="mt-0.5"
                  />
                ) : (
                  <span className="size-6 shrink-0" aria-hidden />
                )}
                <div className="min-w-0 flex-1">
                  {untickable ? (
                    <label htmlFor={id} className="block text-sm font-semibold text-muted-foreground">
                      {packageLabel(t, f.key)}
                    </label>
                  ) : (
                    <p className="text-sm font-semibold text-muted-foreground">{packageLabel(t, f.key)}</p>
                  )}
                  <div className="break-words">
                    <PackageValue field={f} audience="survivor" />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {children}
        <div className="rounded-2xl bg-primary-soft p-4">
          <p className="font-semibold text-primary-dark">{t('preview.mode')}</p>
          <p>{t(`preview.mode${submissionMode}`)}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onSend} disabled={sendDisabled}>
          <Send aria-hidden />
          {t('preview.send')}
        </Button>
      </CardFooter>
    </Card>
  );
}

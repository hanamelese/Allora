import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EyeOff, Send } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import type { PackageField } from '@/mock/data';

/** Referral Package preview (SDS §7.5.5). Phase 1: mock data, no sending. */
export function ReferralPreview({
  fields,
  submissionMode,
  onSend,
}: {
  fields: PackageField[];
  submissionMode: 'PARTNER_DASHBOARD' | 'MANUAL';
  onSend: () => void;
}) {
  const { t } = useTranslation();
  const [unticked, setUnticked] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setUnticked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('preview.title')}</CardTitle>
        <CardDescription>{t('preview.intro')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="divide-y divide-border rounded-2xl border border-border">
          {fields.map((f) => (
            <li key={f.key} className="flex items-start gap-3 px-4 py-3">
              {f.optional && !f.withheld ? (
                <Checkbox id={`pkg-${f.key}`} checked={!unticked.has(f.key)} onCheckedChange={() => toggle(f.key)} className="mt-0.5" />
              ) : (
                <span className="size-6 shrink-0" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <label htmlFor={`pkg-${f.key}`} className="block text-sm font-semibold text-muted-foreground">
                  {f.label}
                </label>
                {f.withheld ? (
                  <p className="flex items-center gap-1.5 font-medium text-rose-dark">
                    <EyeOff className="size-4" aria-hidden />
                    {t('preview.withheld')}
                  </p>
                ) : (
                  <p className={unticked.has(f.key) ? 'text-muted-foreground line-through' : ''}>{f.value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="rounded-2xl bg-primary-soft p-4">
          <p className="font-semibold text-primary-dark">{t('preview.mode')}</p>
          <p>{t(`preview.mode${submissionMode}`)}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onSend}>
          <Send aria-hidden />
          {t('preview.send')}
        </Button>
      </CardFooter>
    </Card>
  );
}

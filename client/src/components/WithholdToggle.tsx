import { useTranslation } from 'react-i18next';
import { EyeOff, Eye } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import type { AnonymityValue } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Anonymity Preference control: Share / Withhold for one field. */
export function WithholdToggle({
  fieldLabel,
  value,
  onChange,
  id,
}: {
  fieldLabel: string;
  value: AnonymityValue | undefined;
  onChange: (v: AnonymityValue) => void;
  id: string;
}) {
  const { t } = useTranslation();
  const withheld = value === 'WITHHOLD';
  return (
    <div className={cn('ml-1 inline-flex items-center gap-2 rounded-full border px-2.5 py-1', withheld ? 'border-rose-dark/30 bg-rose-soft' : 'border-border bg-surface')}>
      {withheld ? <EyeOff className="size-4 text-rose-dark" aria-hidden /> : <Eye className="size-4 text-muted-foreground" aria-hidden />}
      <label htmlFor={id} className={cn('text-sm font-semibold', withheld ? 'text-rose-dark' : 'text-muted-foreground')}>
        {withheld ? t('withhold.withhold') : t('withhold.share')}
      </label>
      <Switch
        id={id}
        checked={withheld}
        onCheckedChange={(c) => onChange(c ? 'WITHHOLD' : 'SHARE')}
        aria-label={t('withhold.aria', { field: fieldLabel })}
        className="h-6 w-10 [&>span]:size-5 [&>span[data-state=checked]]:translate-x-4"
      />
    </div>
  );
}

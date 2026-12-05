import { useTranslation } from 'react-i18next';
import { FlaskConical } from 'lucide-react';

/** Persistent prototype notice on every data-entry screen (SDS §1.5). */
export function PrototypeNotice() {
  const { t } = useTranslation();
  return (
    <div role="note" className="container pt-3">
      <p className="flex items-center gap-2 rounded-full border-[1.5px] border-warning/25 bg-warning-soft/90 px-4 py-2 text-sm font-medium text-warning">
        <FlaskConical className="size-4 shrink-0" aria-hidden />
        <span>
          {t('prototype.notice')} <span className="font-normal">{t('prototype.ai')}</span>
        </span>
      </p>
    </div>
  );
}

export function SampleBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-accent/50 bg-accent-soft px-3 py-0.5 text-sm font-medium text-accent-dark">
      {t('common.sample')}
    </span>
  );
}

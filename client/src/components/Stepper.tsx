import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('onboarding.stepOf', { current: current + 1, total: steps.length })}>
      <p className="mb-3 text-sm font-medium text-muted-foreground">{t('onboarding.stepOf', { current: current + 1, total: steps.length })}</p>
      <ol className="flex flex-wrap items-center gap-2">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s} className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
              <span
                className={cn(
                  'inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold',
                  active && 'bg-primary text-white shadow-soft',
                  done && 'bg-primary-soft text-primary-dark',
                  !active && !done && 'bg-muted text-muted-foreground',
                )}
              >
                <span className={cn('flex size-6 items-center justify-center rounded-full text-xs', active ? 'bg-white/20' : 'bg-surface')}>
                  {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                {s}
              </span>
              {i < steps.length - 1 && <span aria-hidden className="hidden h-px w-6 bg-border sm:block" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

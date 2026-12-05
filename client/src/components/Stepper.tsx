import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('onboarding.stepOf', { current: current + 1, total: steps.length })}>
      <p className="mb-3 text-sm font-medium text-muted-foreground">{t('onboarding.stepOf', { current: current + 1, total: steps.length })}</p>
      <ol className="pill-bar inline-flex flex-wrap items-center gap-1.5 p-1.5">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={s} className="flex items-center gap-2" aria-current={active ? 'step' : undefined}>
              <span
                className={cn(
                  'inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium',
                  active && 'bg-surface text-foreground shadow-lift',
                  done && 'text-foreground',
                  !active && !done && 'text-foreground/75',
                )}
              >
                <span className={cn('flex size-6 items-center justify-center rounded-full text-xs', active ? 'bg-primary text-white' : done ? 'bg-primary/90 text-white' : 'bg-surface/80')}>
                  {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                {s}
              </span>
              
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

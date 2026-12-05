import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const current = i18n.language === 'am' ? 'am' : 'en';
  return (
    <div role="group" aria-label={t('topbar.language')} className={cn('inline-flex rounded-full border-[1.5px] border-white/70 bg-panel/70 p-1', className)}>
      {(['am', 'en'] as const).map((lng) => (
        <button
          key={lng}
          type="button"
          lang={lng}
          aria-pressed={current === lng}
          onClick={() => i18n.changeLanguage(lng)}
          className={cn(
            'min-h-9 rounded-full px-3 text-sm font-medium transition-colors',
            current === lng ? 'bg-surface text-foreground shadow-soft' : 'text-foreground/80 hover:text-foreground',
          )}
        >
          {lng === 'am' ? 'አማርኛ' : 'English'}
        </button>
      ))}
    </div>
  );
}

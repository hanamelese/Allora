import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Logo() {
  const { t } = useTranslation();
  return (
    <Link to="/" className="inline-flex items-center gap-2 rounded-full pr-2" aria-label={`${t('app.name')} – ${t('common.home')}`}>
      <svg viewBox="0 0 32 32" className="size-9" aria-hidden>
        <rect width="32" height="32" rx="10" fill="#0F766E" />
        <path d="M6 21c3-6 7-9 10-9s7 3 10 9" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M9 21v-3M16 21v-6M23 21v-3" stroke="#F4A7B9" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="font-heading text-lg font-bold tracking-tight">{t('app.name')}</span>
    </Link>
  );
}

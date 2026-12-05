import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Phone, ShieldAlert } from 'lucide-react';
import { appConfig } from '@/lib/config';

/** Urgent-safety panel (SDS §6, §7.10.6). Contacts come only from server/config/emergency.json (verified entries). */
export function UrgentSafetyPanel() {
  const { t } = useTranslation();
  const contacts = appConfig.emergencyContacts;
  return (
    <motion.section
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      role="region"
      aria-labelledby="urgent-title"
      className="rounded-3xl border-[1.5px] border-rose-dark/25 bg-rose-soft p-5"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 size-6 shrink-0 text-rose-dark" aria-hidden />
        <div className="space-y-3">
          <h3 id="urgent-title" className="text-lg font-medium text-rose-dark">
            {t('urgent.title')}
          </h3>
          <p>{t('urgent.body')}</p>
          <div>
            <h4 className="mb-2 font-medium">{t('urgent.contactsTitle')}</h4>
            {contacts.length === 0 ? (
              <p className="text-muted-foreground">{t('urgent.noContacts')}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {contacts.map((c) => (
                  <li key={`${c.name}-${c.number}`}>
                    <a
                      href={`tel:${c.number.replace(/[^\d+]/g, '')}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 py-2 font-semibold text-rose-dark shadow-soft"
                    >
                      <Phone className="size-4" aria-hidden />
                      {c.name}: {c.number}
                    </a>
                    {c.description && <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

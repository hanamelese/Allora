import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { EyeOff } from 'lucide-react';
import type { PackageField } from '@shared/referral';

export type PackageAudience = 'survivor' | 'partner';

export function packageLabel(t: TFunction, key: string): string {
  return t(`package.labels.${key}`);
}

const join = (parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ');

/** Human-readable value of one Referral Package field. Enum codes are translated. */
export function formatPackageValue(t: TFunction, lang: string, key: string, value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const list = (prefix: string) => (Array.isArray(value) ? value.map((v) => t(`${prefix}.${v}`)).join(', ') : null);
  const yesNo = (v: unknown) => (v === true ? t('common.yes') : v === false ? t('common.no') : null);
  const v = value as Record<string, string | boolean | null>;
  switch (key) {
    case 'preferredLanguage':
      return t(`options.language.${value}`);
    case 'region':
      return t(`options.region.${value}`);
    case 'ageRange':
      return t(`options.ageRange.${value}`);
    case 'accessibilityNeeds':
      return list('options.accessibilityNeed');
    case 'safeContact':
      return join([v.method ? t(`options.safeContactMethod.${v.method}`) : null, v.detail as string, v.time as string]) || null;
    case 'issueType':
      return t(`options.issueType.${value}`);
    case 'isOngoing':
    case 'legalSupportRequested':
      return yesNo(value);
    case 'occurredOn':
      return join([v.date ? new Date(`${v.date}T00:00:00`).toLocaleDateString(lang) : null, v.periodNote as string]) || null;
    case 'incidentLocation':
      return join([v.region ? t(`options.region.${v.region}`) : null, v.city as string, v.placeNote as string]) || null;
    case 'perpetrator':
      return join([v.relationship ? t(`options.perpetratorRelationship.${v.relationship}`) : null, v.details as string]) || null;
    case 'healthConcern':
      return join([yesNo(v.concern), v.note as string]) || null;
    case 'previousReport':
      return join([v.type ? t(`options.previousReport.${v.type}`) : null, v.note as string]) || null;
    case 'desiredOutcomes':
      return list('options.desiredOutcome') || null;
    case 'purpose':
      return Array.isArray(value) ? value.map((p) => t(`report.purpose${p}`)).join(', ') || null : null;
    case 'evidenceAvailable':
      return list('options.evidence') || null;
    case 'urgency':
      return t(`report.urgency${value}`);
    default:
      return typeof value === 'string' ? value : String(value);
  }
}

export function WithheldBadge({ audience }: { audience: PackageAudience }) {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-soft px-2.5 py-0.5 text-sm font-medium text-rose-dark">
      <EyeOff className="size-3.5" aria-hidden />
      {audience === 'partner' ? t('package.withheldBySurvivor') : t('common.withheld')}
    </span>
  );
}

/** One package field as label + value. Withheld and unticked fields never have a value to show. */
export function PackageValue({ field, audience }: { field: PackageField; audience: PackageAudience }) {
  const { t, i18n } = useTranslation();
  if (field.state === 'WITHHELD' || (field.state === 'NOT_SHARED' && audience === 'partner')) {
    return <WithheldBadge audience={audience} />;
  }
  if (field.state === 'NOT_SHARED') return <span className="text-muted-foreground">{t('package.notShared')}</span>;
  const text = formatPackageValue(t, i18n.language, field.key, field.value);
  return <span className={text ? 'whitespace-pre-line' : 'text-muted-foreground'}>{text || t('common.notProvided')}</span>;
}

/** Read-only Referral Package, optionally limited to some keys (e.g. one brief section). */
export function PackageView({ fields, audience, keys }: { fields: PackageField[]; audience: PackageAudience; keys?: string[] }) {
  const { t } = useTranslation();
  const rows = keys ? keys.map((k) => fields.find((f) => f.key === k)).filter((f): f is PackageField => !!f) : fields;
  return (
    <dl className="divide-y divide-border">
      {rows.map((f) => (
        <div key={f.key} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-4">
          <dt className="text-sm font-semibold text-muted-foreground">{packageLabel(t, f.key)}</dt>
          <dd className="min-w-0 break-words">
            <PackageValue field={f} audience={audience} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

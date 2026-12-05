import { useTranslation } from 'react-i18next';
import { EyeOff } from 'lucide-react';
import type { CaseIssue, Profile } from '@/lib/types';

interface Row {
  label: string;
  value: string | null | undefined;
  withheld?: boolean;
}

export function SummaryList({ rows }: { rows: Row[] }) {
  const { t } = useTranslation();
  return (
    <dl className="divide-y divide-border">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-4">
          <dt className="text-sm font-semibold text-muted-foreground">{r.label}</dt>
          <dd className="min-w-0 break-words">
            <span className={r.value ? '' : 'text-muted-foreground'}>{r.value || t('common.notProvided')}</span>
            {r.withheld && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-rose-soft px-2.5 py-0.5 text-sm font-medium text-rose-dark">
                <EyeOff className="size-3.5" aria-hidden />
                {t('common.withheld')}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ProfileSummary({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const w = (k: string) => profile.anonymity?.[k] === 'WITHHOLD';
  const L = (k: string) => t(`fields.profile.${k}.label`);
  const safeContact = profile.safeContactMethod
    ? [t(`options.safeContactMethod.${profile.safeContactMethod}`), profile.safeContactDetail, profile.safeContactTime].filter(Boolean).join(' · ')
    : null;
  return (
    <SummaryList
      rows={[
        { label: L('alias'), value: profile.alias },
        { label: L('preferredLanguage'), value: t(`options.language.${profile.preferredLanguage}`) },
        { label: L('region'), value: profile.region ? t(`options.region.${profile.region}`) : null },
        { label: L('city'), value: profile.city, withheld: w('city') },
        { label: L('fullName'), value: profile.fullName, withheld: w('fullName') },
        { label: L('ageRange'), value: profile.ageRange ? t(`options.ageRange.${profile.ageRange}`) : null, withheld: w('ageRange') },
        { label: L('safeContactMethod'), value: safeContact, withheld: w('safeContact') },
        {
          label: L('accessibilityNeeds'),
          value: profile.accessibilityNeeds.map((a) => t(`options.accessibilityNeed.${a}`)).join(', '),
          withheld: w('accessibilityNeeds'),
        },
        { label: L('supportNeeds'), value: profile.supportNeeds.map((s) => t(`options.serviceCategory.${s}`)).join(', ') },
      ]}
    />
  );
}

export function IssueSummary({ issue }: { issue: CaseIssue }) {
  const { t, i18n } = useTranslation();
  const w = (k: string) => issue.anonymity?.[k] === 'WITHHOLD';
  const L = (k: string) => t(`fields.issue.${k}.label`);
  const when = [issue.occurredOn ? new Date(`${issue.occurredOn}T00:00:00`).toLocaleDateString(i18n.language) : null, issue.occurredPeriodNote]
    .filter(Boolean)
    .join(' · ');
  const where = [issue.incidentRegion ? t(`options.region.${issue.incidentRegion}`) : null, issue.incidentCity, issue.incidentPlaceNote].filter(Boolean).join(' · ');
  const perp = [issue.perpetratorRelationship ? t(`options.perpetratorRelationship.${issue.perpetratorRelationship}`) : null, issue.perpetratorDetails]
    .filter(Boolean)
    .join(' · ');
  const health = issue.healthConcern === null ? null : [issue.healthConcern ? t('common.yes') : t('common.no'), issue.healthConcernNote].filter(Boolean).join(' · ');
  const prev = issue.previousReport ? [t(`options.previousReport.${issue.previousReport}`), issue.previousReportNote].filter(Boolean).join(' · ') : null;
  return (
    <SummaryList
      rows={[
        { label: L('issueType'), value: t(`options.issueType.${issue.issueType}`) },
        { label: L('narrative'), value: issue.narrative, withheld: w('narrative') },
        { label: L('isOngoing'), value: issue.isOngoing ? t('common.yes') : t('common.no') },
        { label: L('occurredOn'), value: when, withheld: w('occurredOn') },
        { label: L('incidentRegion'), value: where, withheld: w('incidentLocation') },
        { label: L('perpetratorRelationship'), value: perp, withheld: w('perpetrator') },
        { label: L('healthConcern'), value: health, withheld: w('healthConcern') },
        { label: L('previousReport'), value: prev, withheld: w('previousReport') },
        { label: L('witnessesNote'), value: issue.witnessesNote, withheld: w('witnesses') },
        { label: L('desiredOutcomes'), value: issue.desiredOutcomes.map((o) => t(`options.desiredOutcome.${o}`)).join(', ') },
      ]}
    />
  );
}

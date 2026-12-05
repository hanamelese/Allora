import { useTranslation } from 'react-i18next';
import { FileText, Scale, Sparkles } from 'lucide-react';
import type { AiBrief, PackageField, StructuredBrief } from '@shared/referral';
import { PackageView, type PackageAudience } from '@/components/PackageView';

const SECTION_LABEL: Record<string, string> = {
  summary: 'report.sectionSummary',
  survivor: 'report.sectionSurvivor',
  incident: 'report.sectionIncident',
  support: 'report.sectionSupport',
  urgency: 'report.sectionUrgency',
  statement: 'report.sectionStatement',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1">
      <h4 className="font-heading text-base font-medium">{title}</h4>
      {children}
    </section>
  );
}

/** Structured Original: her own inputs arranged into formal sections (no AI). */
export function StructuredBriefView({
  structured,
  fields,
  audience,
  providerName,
}: {
  structured: StructuredBrief;
  fields: PackageField[];
  audience: PackageAudience;
  providerName: string;
}) {
  const { t } = useTranslation();
  return (
    <article className="space-y-4 rounded-3xl border-[1.5px] border-border/80 bg-surface p-5">
      <header className="flex items-center gap-2">
        <FileText className="size-5 text-primary" aria-hidden />
        <h3 className="font-heading text-lg font-medium">{t('brief.structuredHeading', { provider: providerName })}</h3>
      </header>
      {structured.sections.map((s) => (
        <Section key={s.id} title={t(SECTION_LABEL[s.id])}>
          <PackageView fields={fields} audience={audience} keys={s.keys} />
        </Section>
      ))}
    </article>
  );
}

/** AI-Enhanced Brief: read-only. Survivor details and her own statement come from the package verbatim. */
export function AiBriefView({
  ai,
  fields,
  structured,
  audience,
}: {
  ai: AiBrief;
  fields: PackageField[];
  structured: StructuredBrief;
  audience: PackageAudience;
}) {
  const { t } = useTranslation();
  const keysOf = (id: string) => structured.sections.find((s) => s.id === id)?.keys ?? [];
  const text = (v: string) => (v ? <p className="whitespace-pre-line">{v}</p> : <p className="text-muted-foreground">{t('common.notProvided')}</p>);
  return (
    <article lang={ai.language} className="space-y-4 rounded-3xl border-[1.5px] border-accent/30 bg-accent-soft/40 p-5">
      <header className="space-y-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-accent-dark">
          <Sparkles className="size-4" aria-hidden />
          {t('report.aiTab')}
        </p>
        <h3 className="font-heading text-lg font-medium">{ai.title}</h3>
      </header>
      <Section title={t('report.sectionSummary')}>{text(ai.summary)}</Section>
      <Section title={t('report.sectionSurvivor')}>
        <PackageView fields={fields} audience={audience} keys={keysOf('survivor')} />
      </Section>
      <Section title={t('report.sectionIncident')}>
        {ai.chronologicalFacts.length ? (
          <ol className="list-inside list-decimal space-y-1">
            {ai.chronologicalFacts.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ol>
        ) : (
          text('')
        )}
      </Section>
      <Section title={t('report.sectionSupport')}>{text(ai.supportRequested)}</Section>
      <Section title={t('report.sectionUrgency')}>{text(ai.urgency)}</Section>
      <Section title={t('report.sectionStatement')}>
        <PackageView fields={fields} audience={audience} keys={keysOf('statement')} />
      </Section>
      {ai.notes && <Section title={t('brief.notes')}>{text(ai.notes)}</Section>}
      <Section title={t('report.sectionLegal')}>
        {ai.legalReferences.length ? (
          <ul className="space-y-2">
            {ai.legalReferences.map((r) => (
              <li key={r.entryId} className="flex gap-2">
                <Scale className="mt-1 size-4 shrink-0 text-accent-dark" aria-hidden />
                <span>
                  <span className="font-semibold">
                    {r.instrument}
                    {r.article ? `, ${r.article}` : ''}
                  </span>{' '}
                  — {r.relevance}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">{t('brief.noLegalReferences')}</p>
        )}
        <p className="text-sm text-muted-foreground">{t('report.legalDisclaimer')}</p>
      </Section>
    </article>
  );
}

/** The brief stored in a referral package, in the version she chose. */
export function StoredBriefView({
  brief,
  fields,
  audience,
  providerName,
}: {
  brief: NonNullable<import('@shared/referral').ReferralPackage['brief']>;
  fields: PackageField[];
  audience: PackageAudience;
  providerName: string;
}) {
  return brief.version === 'AI_ENHANCED' ? (
    <AiBriefView ai={brief.ai} fields={fields} structured={brief.structured} audience={audience} />
  ) : (
    <StructuredBriefView structured={brief.structured} fields={fields} audience={audience} providerName={providerName} />
  );
}

// Referral Package builder (SDS §7.7). Builds the minimum data set from the profile, the chosen
// Case Issue and (for LEGAL) the Report, EXCLUDING every withheld or unticked field: only SHARED
// fields ever carry a value.
import type { CaseIssue, Provider, Report, ServiceCategory, SurvivorProfile, User } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { HttpError } from '../../lib/http';
import { decryptFields, ISSUE_ENCRYPTED, PROFILE_ENCRYPTED, REPORT_ENCRYPTED } from '../../lib/crypto';
import { ISSUE_WITHHOLDABLE, OPTIONAL_PACKAGE_KEYS, PROFILE_WITHHOLDABLE } from '../../shared/fields';
import type { PackageField, PackageSection, StructuredBrief } from '../../shared/referral';

export interface ReferralContext {
  user: Pick<User, 'id' | 'alias' | 'preferredLanguage'>;
  profile: SurvivorProfile;
  issue: CaseIssue;
  report: Report | null;
  provider: Provider;
  category: ServiceCategory;
}

/** Loads and authorizes everything a referral needs. Survivor must own the issue and report. */
export async function loadReferralContext(params: {
  userId: string;
  issueId: string;
  reportId?: string;
  providerId: string;
  category: ServiceCategory;
}): Promise<ReferralContext> {
  const { userId, issueId, reportId, providerId, category } = params;
  const [user, issue, report, provider] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, include: { profile: true } }),
    prisma.caseIssue.findFirst({ where: { id: issueId, userId } }),
    reportId ? prisma.report.findFirst({ where: { id: reportId, userId } }) : Promise.resolve(null),
    prisma.provider.findUnique({ where: { id: providerId } }),
  ]);
  if (!user?.profile) throw new HttpError(404, 'PROFILE_NOT_FOUND');
  if (!issue) throw new HttpError(404, 'ISSUE_NOT_FOUND');
  if (issue.status !== 'ACTIVE') throw new HttpError(409, 'ISSUE_ARCHIVED');
  if (reportId && !report) throw new HttpError(404, 'REPORT_NOT_FOUND');
  if (report && report.issueId !== issue.id) throw new HttpError(400, 'REPORT_ISSUE_MISMATCH');
  if (category === 'LEGAL' && (!report || !report.legalSupportRequested || report.status === 'DRAFT')) {
    throw new HttpError(400, 'LEGAL_REPORT_REQUIRED');
  }
  // Only VERIFIED providers are listed, matched or referred to.
  if (!provider || provider.verificationStatus !== 'VERIFIED') throw new HttpError(404, 'PROVIDER_NOT_FOUND');
  if (!provider.categories.includes(category)) throw new HttpError(400, 'PROVIDER_CATEGORY_MISMATCH');

  return {
    user: { id: user.id, alias: user.alias, preferredLanguage: user.preferredLanguage },
    profile: decryptFields(user.profile, PROFILE_ENCRYPTED),
    issue: decryptFields(issue, ISSUE_ENCRYPTED),
    report: report ? decryptFields(report, REPORT_ENCRYPTED) : null,
    provider,
    category,
  };
}

type Anon = Record<string, string>;

const isEmpty = (v: unknown) =>
  v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every((x) => x === null || x === undefined || x === ''));

/** Optional keys she has not withheld, i.e. what she may tick or untick in the preview. */
export function availableOptionalKeys(ctx: ReferralContext): string[] {
  const profileAnon = (ctx.profile.anonymity ?? {}) as Anon;
  const issueAnon = (ctx.issue.anonymity ?? {}) as Anon;
  return [
    ...PROFILE_WITHHOLDABLE.filter((k) => profileAnon[k] !== 'WITHHOLD'),
    ...ISSUE_WITHHOLDABLE.filter((k) => issueAnon[k] !== 'WITHHOLD'),
  ];
}

/**
 * Builds the package fields. `fieldsShared` lists the optional keys she keeps ticked; when omitted,
 * every non-withheld optional key is shared. A withheld key can never be shared.
 */
export function buildPackageFields(ctx: ReferralContext, fieldsShared?: readonly string[]): PackageField[] {
  const { user, profile: p, issue: i, report: r } = ctx;
  const profileAnon = (p.anonymity ?? {}) as Anon;
  const issueAnon = (i.anonymity ?? {}) as Anon;
  const available = new Set(availableOptionalKeys(ctx));
  if (fieldsShared) {
    for (const k of fieldsShared) {
      if (!available.has(k)) throw new HttpError(400, 'FIELD_WITHHELD');
    }
  }
  const ticked = new Set(fieldsShared ?? available);
  const fields: PackageField[] = [];

  const required = (section: PackageSection, key: string, value: unknown) =>
    fields.push({ key, section, state: 'SHARED', optional: false, value: isEmpty(value) ? null : value });

  const optional = (section: PackageSection, key: string, anon: Anon, value: unknown) => {
    if (anon[key] === 'WITHHOLD') return fields.push({ key, section, state: 'WITHHELD', optional: true });
    if (!ticked.has(key)) return fields.push({ key, section, state: 'NOT_SHARED', optional: true });
    fields.push({ key, section, state: 'SHARED', optional: true, value: isEmpty(value) ? null : value });
  };

  // Survivor details
  required('survivor', 'alias', user.alias);
  required('survivor', 'preferredLanguage', user.preferredLanguage);
  required('survivor', 'region', p.region);
  optional('survivor', 'city', profileAnon, p.city);
  optional('survivor', 'fullName', profileAnon, p.fullName);
  optional('survivor', 'ageRange', profileAnon, p.ageRange);
  optional('survivor', 'safeContact', profileAnon, {
    method: p.safeContactMethod,
    detail: p.safeContactDetail,
    time: p.safeContactTime,
  });
  optional('survivor', 'accessibilityNeeds', profileAnon, p.accessibilityNeeds);

  // Case Issue
  required('issue', 'issueType', i.issueType);
  required('issue', 'isOngoing', i.isOngoing);
  optional('issue', 'narrative', issueAnon, i.narrative);
  optional('issue', 'occurredOn', issueAnon, {
    date: i.occurredOn ? i.occurredOn.toISOString().slice(0, 10) : null,
    periodNote: i.occurredPeriodNote,
  });
  optional('issue', 'incidentLocation', issueAnon, { region: i.incidentRegion, city: i.incidentCity, placeNote: i.incidentPlaceNote });
  optional('issue', 'perpetrator', issueAnon, { relationship: i.perpetratorRelationship, details: i.perpetratorDetails });
  optional('issue', 'healthConcern', issueAnon, { concern: i.healthConcern, note: i.healthConcernNote });
  optional('issue', 'previousReport', issueAnon, { type: i.previousReport, note: i.previousReportNote });
  optional('issue', 'witnesses', issueAnon, i.witnessesNote);
  required('issue', 'desiredOutcomes', i.desiredOutcomes);

  // Report details (feature-specific fields she entered for this purpose)
  if (r) {
    required('report', 'purpose', r.purpose);
    required('report', 'evidenceAvailable', r.evidenceAvailable);
    required('report', 'previousLegalAction', r.previousLegalAction);
    required('report', 'urgency', r.urgency);
    required('report', 'additionalStatement', r.additionalStatement);
    required('report', 'legalSupportRequested', r.legalSupportRequested);
  }
  return fields;
}

/** The optional keys actually shared, in canonical order (used for consent and brief tokens). */
export function sharedOptionalKeys(fields: PackageField[]): string[] {
  const shared = new Set(fields.filter((f) => f.optional && f.state === 'SHARED').map((f) => f.key));
  return OPTIONAL_PACKAGE_KEYS.filter((k) => shared.has(k));
}

/** Structured Original (SDS §8.3): deterministic template, no AI. Sections reference package keys. */
export function buildStructuredOriginal(fields: PackageField[]): StructuredBrief {
  const present = new Set(fields.map((f) => f.key));
  const keep = (keys: string[]) => keys.filter((k) => present.has(k));
  return {
    sections: [
      { id: 'summary', keys: keep(['issueType', 'isOngoing', 'purpose']) },
      { id: 'survivor', keys: keep(['alias', 'preferredLanguage', 'region', 'city', 'fullName', 'ageRange', 'safeContact', 'accessibilityNeeds']) },
      {
        id: 'incident',
        keys: keep(['narrative', 'occurredOn', 'incidentLocation', 'perpetrator', 'healthConcern', 'previousReport', 'witnesses', 'evidenceAvailable', 'previousLegalAction']),
      },
      { id: 'support', keys: keep(['purpose', 'desiredOutcomes', 'legalSupportRequested']) },
      { id: 'urgency', keys: keep(['urgency']) },
      { id: 'statement', keys: keep(['additionalStatement']) },
    ],
  };
}

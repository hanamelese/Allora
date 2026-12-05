// Survivor Profile and Case Issue field definitions (SDS §6).
import { z } from 'zod';

export const REGIONS = [
  'ADDIS_ABABA', 'AFAR', 'AMHARA', 'BENISHANGUL_GUMUZ', 'CENTRAL_ETHIOPIA', 'DIRE_DAWA',
  'GAMBELA', 'HARARI', 'OROMIA', 'SIDAMA', 'SOMALI', 'SOUTH_ETHIOPIA', 'SOUTH_WEST_ETHIOPIA', 'TIGRAY',
] as const;

export const LANGUAGES = ['am', 'en'] as const;
export const AGE_RANGES = ['UNDER_18', 'AGE_18_24', 'AGE_25_34', 'AGE_35_44', 'AGE_45_54', 'AGE_55_PLUS'] as const;
export const SAFE_CONTACT_METHODS = ['NONE', 'PHONE', 'SMS', 'EMAIL', 'IN_PERSON'] as const;
export const ACCESSIBILITY_NEEDS = ['VISION', 'HEARING', 'MOBILITY', 'COGNITIVE', 'SPEECH', 'LOW_LITERACY'] as const;
export const SERVICE_CATEGORIES = ['LEGAL', 'HEALTHCARE', 'PSYCHOSOCIAL', 'PROTECTION'] as const;
export const ISSUE_TYPES = [
  'PHYSICAL', 'SEXUAL', 'PSYCHOLOGICAL', 'ECONOMIC', 'HARMFUL_TRADITIONAL_PRACTICE', 'ONLINE_ABUSE', 'OTHER',
] as const;
export const PERPETRATOR_RELATIONSHIPS = [
  'INTIMATE_PARTNER', 'FORMER_PARTNER', 'FAMILY_MEMBER', 'ACQUAINTANCE', 'EMPLOYER_OR_COLLEAGUE',
  'AUTHORITY_FIGURE', 'STRANGER', 'OTHER', 'PREFER_NOT_TO_SAY',
] as const;
export const PREVIOUS_REPORTS = ['NONE', 'POLICE', 'OTHER'] as const;
export const DESIRED_OUTCOMES = [
  'SAFETY', 'MEDICAL_CARE', 'COUNSELLING', 'LEGAL_ADVICE_OR_ACTION', 'SHELTER', 'INFORMATION_ONLY', 'OTHER',
] as const;

export const ANONYMITY_VALUES = ['SHARE', 'WITHHOLD'] as const;

/** Profile fields that can be withheld (Anonymity Preference keys). */
export const PROFILE_WITHHOLDABLE = ['city', 'fullName', 'ageRange', 'safeContact', 'accessibilityNeeds'] as const;
/** Case Issue fields that can be withheld. */
export const ISSUE_WITHHOLDABLE = [
  'narrative', 'occurredOn', 'incidentLocation', 'perpetrator', 'healthConcern', 'previousReport', 'witnesses',
] as const;

const optText = (max = 2000) =>
  z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

/** Optional choice: an empty string (unselected form control) becomes null. */
const optEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess((v) => (v === '' ? null : v), z.enum(values).nullable().optional());

/** Optional yes/no: '' becomes null, 'yes'/'no' strings are accepted from radio controls. */
const optBool = z.preprocess(
  (v) => (v === '' || v === undefined ? null : v === 'yes' ? true : v === 'no' ? false : v),
  z.boolean().nullable().optional(),
);

/**
 * Anonymity Preference map. Untouched toggles arrive as undefined (form controls register the key
 * before a choice is made); they mean "not withheld", so they are dropped rather than rejected.
 */
export const anonymityMap = <K extends readonly [string, ...string[]]>(keys: K) =>
  z
    .record(z.enum(keys), z.enum(ANONYMITY_VALUES).optional())
    .transform(
      (m) =>
        Object.fromEntries(Object.entries(m).filter(([, v]) => v !== undefined)) as Partial<
          Record<K[number], (typeof ANONYMITY_VALUES)[number]>
        >,
    );

export const aliasSchema = z
  .string()
  .trim()
  .min(2)
  .max(40)
  .regex(/^[\p{L}\p{N} ._-]+$/u, 'Use letters, numbers, spaces, dot, dash or underscore');

export const passcodeSchema = z.string().min(6).max(128);

export const profileInputSchema = z.object({
  alias: aliasSchema,
  preferredLanguage: z.enum(LANGUAGES),
  region: z.enum(REGIONS),
  city: optText(100),
  fullName: optText(200),
  ageRange: optEnum(AGE_RANGES),
  safeContactMethod: optEnum(SAFE_CONTACT_METHODS),
  safeContactDetail: optText(300),
  safeContactTime: optText(200),
  accessibilityNeeds: z.array(z.enum(ACCESSIBILITY_NEEDS)).default([]),
  supportNeeds: z.array(z.enum(SERVICE_CATEGORIES)).default([]),
  anonymity: anonymityMap(PROFILE_WITHHOLDABLE).default({}),
});
export type ProfileInput = z.infer<typeof profileInputSchema>;

export const profileAnonymitySchema = z.object({
  anonymity: anonymityMap(PROFILE_WITHHOLDABLE),
});

export const issueInputSchema = z.object({
  issueType: z.enum(ISSUE_TYPES),
  narrative: z.string().trim().min(1).max(10000),
  occurredOn: z.preprocess(
    (v) => (v === '' ? null : v),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  ),
  occurredPeriodNote: optText(200),
  isOngoing: z.preprocess((v) => (v === 'yes' ? true : v === 'no' ? false : v), z.boolean()),
  incidentRegion: optEnum(REGIONS),
  incidentCity: optText(100),
  incidentPlaceNote: optText(500),
  perpetratorRelationship: optEnum(PERPETRATOR_RELATIONSHIPS),
  perpetratorDetails: optText(2000),
  healthConcern: optBool,
  healthConcernNote: optText(2000),
  previousReport: optEnum(PREVIOUS_REPORTS),
  previousReportNote: optText(2000),
  witnessesNote: optText(2000),
  desiredOutcomes: z.array(z.enum(DESIRED_OUTCOMES)).default([]),
  anonymity: anonymityMap(ISSUE_WITHHOLDABLE).default({}),
});
export type IssueInput = z.infer<typeof issueInputSchema>;

export const issueUpdateSchema = issueInputSchema.partial().extend({
  status: z.enum(['ACTIVE', 'ARCHIVED']).optional(),
});

// ---------------------------------------------------------------------------
// Confidential GBV Reporting (SDS §7.4) and referrals (SDS §7.7)
// ---------------------------------------------------------------------------

export const REPORT_PURPOSES = ['DOCUMENTATION', 'LEGAL_COMPLAINT', 'PROTECTION_ORDER', 'OTHER'] as const;
/** Evidence is described only (kinds), never uploaded. */
export const EVIDENCE_TYPES = ['MEDICAL_RECORD', 'PHOTOS', 'MESSAGES', 'WITNESS', 'DOCUMENTS', 'OTHER'] as const;
export const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH'] as const;
export const REFERRAL_STATUSES = [
  'SENT', 'PENDING_MANUAL_DELIVERY', 'DELIVERED_MANUALLY', 'RECEIVED', 'IN_REVIEW',
  'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED', 'WITHDRAWN',
] as const;
/** Status actions available to partner staff (SDS §7.6). */
export const PARTNER_ACTIONS = ['RECEIVED', 'IN_REVIEW', 'SUPPORT_ARRANGED', 'UNABLE_TO_ASSIST', 'CLOSED'] as const;
export const BRIEF_VERSIONS = ['NONE', 'AI_ENHANCED', 'STRUCTURED_ORIGINAL'] as const;
/** Optional (untickable) Referral Package keys: the withholdable profile and issue fields. */
export const OPTIONAL_PACKAGE_KEYS = [...PROFILE_WITHHOLDABLE, ...ISSUE_WITHHOLDABLE] as const;

export const reportInputSchema = z.object({
  issueId: z.string().uuid(),
  purpose: z.array(z.enum(REPORT_PURPOSES)).default([]),
  evidenceAvailable: z.array(z.enum(EVIDENCE_TYPES)).default([]),
  previousLegalAction: optText(2000),
  urgency: optEnum(URGENCY_LEVELS),
  additionalStatement: optText(5000),
  legalSupportRequested: z.preprocess((v) => (v === 'yes' ? true : v === 'no' ? false : v), z.boolean()),
});
export type ReportInput = z.infer<typeof reportInputSchema>;

export const fieldsSharedSchema = z.array(z.enum(OPTIONAL_PACKAGE_KEYS)).max(OPTIONAL_PACKAGE_KEYS.length);

export const briefRequestSchema = z.object({
  providerId: z.string().uuid(),
  /** Optional keys she keeps ticked; omitted means every non-withheld optional field. */
  fieldsShared: fieldsSharedSchema.optional(),
});

export const referralPreviewSchema = z.object({
  providerId: z.string().uuid(),
  category: z.enum(SERVICE_CATEGORIES),
  issueId: z.string().uuid(),
  reportId: z.string().uuid().optional(),
  fieldsShared: fieldsSharedSchema.optional(),
});

/** Explicit consent payload (SDS §7.7). `consent` must literally be true. */
export const referralConsentSchema = referralPreviewSchema.extend({
  fieldsShared: fieldsSharedSchema,
  wordingVersion: z.string().min(1).max(40),
  consent: z.literal(true),
  briefVersion: z.enum(BRIEF_VERSIONS).default('NONE'),
  aiBrief: z.unknown().optional(),
  briefToken: z.string().max(200).optional(),
});

export const partnerStatusSchema = z.object({
  status: z.enum(PARTNER_ACTIONS),
  messageToSurvivor: optText(1000),
});

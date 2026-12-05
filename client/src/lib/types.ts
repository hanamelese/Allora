import type {
  AGE_RANGES, ACCESSIBILITY_NEEDS, ISSUE_TYPES, LANGUAGES, SAFE_CONTACT_METHODS, SERVICE_CATEGORIES,
  PREVIOUS_REPORTS, DESIRED_OUTCOMES, PERPETRATOR_RELATIONSHIPS,
} from '@shared/fields';

export type Role = 'SURVIVOR' | 'PROVIDER_STAFF' | 'ADMIN';
export type Language = (typeof LANGUAGES)[number];
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];
export type AnonymityValue = 'SHARE' | 'WITHHOLD';
export type AnonymityMap = Record<string, AnonymityValue>;

export interface Me {
  id: string;
  role: Role;
  alias: string;
  preferredLanguage: Language;
  onboarded: boolean;
  provider: { id: string; name: string } | null;
}

export interface Profile {
  alias: string;
  preferredLanguage: Language;
  fullName: string | null;
  ageRange: (typeof AGE_RANGES)[number] | null;
  region: string | null;
  city: string | null;
  safeContactMethod: (typeof SAFE_CONTACT_METHODS)[number] | null;
  safeContactDetail: string | null;
  safeContactTime: string | null;
  accessibilityNeeds: (typeof ACCESSIBILITY_NEEDS)[number][];
  supportNeeds: ServiceCategory[];
  anonymity: AnonymityMap;
  updatedAt: string;
}

export interface ReportSummary {
  id: string;
  status: 'DRAFT' | 'READY' | 'REFERRED';
  legalSupportRequested: boolean;
  createdAt: string;
}

export interface CaseIssue {
  id: string;
  issueType: (typeof ISSUE_TYPES)[number];
  narrative: string;
  occurredOn: string | null;
  occurredPeriodNote: string | null;
  isOngoing: boolean;
  incidentRegion: string | null;
  incidentCity: string | null;
  incidentPlaceNote: string | null;
  perpetratorRelationship: (typeof PERPETRATOR_RELATIONSHIPS)[number] | null;
  perpetratorDetails: string | null;
  healthConcern: boolean | null;
  healthConcernNote: string | null;
  previousReport: (typeof PREVIOUS_REPORTS)[number] | null;
  previousReportNote: string | null;
  witnessesNote: string | null;
  desiredOutcomes: (typeof DESIRED_OUTCOMES)[number][];
  anonymity: AnonymityMap;
  status: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
  reports: ReportSummary[];
}

export interface ReferralSummary {
  id: string;
  category: ServiceCategory;
  status: string;
  submissionMode: 'PARTNER_DASHBOARD' | 'MANUAL';
  issueId: string;
  createdAt: string;
  updatedAt: string;
  provider: { id: string; name: string; type: 'ORGANIZATION' | 'INDIVIDUAL' };
  latestUpdate: { status: string; messageToSurvivor: string | null; createdAt: string } | null;
}

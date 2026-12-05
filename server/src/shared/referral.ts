// Referral Package and Legal Referral Brief shapes (SDS §5, §7.7, §8.3). Shared with the client.
import { z } from 'zod';

export const CONSENT_WORDING_VERSION = 'consent-v1';

export type PackageSection = 'survivor' | 'issue' | 'report';
/** SHARED carries a value; WITHHELD (Anonymity Preference) and NOT_SHARED (unticked) never do. */
export type PackageFieldState = 'SHARED' | 'WITHHELD' | 'NOT_SHARED';

export interface PackageField {
  key: string;
  section: PackageSection;
  state: PackageFieldState;
  optional: boolean;
  value?: unknown;
}

export interface StructuredBriefSection {
  id: 'summary' | 'survivor' | 'incident' | 'support' | 'urgency' | 'statement';
  keys: string[];
}

/** Structured Original: her own inputs arranged into the formal sections (no AI). */
export interface StructuredBrief {
  sections: StructuredBriefSection[];
}

export const AI_STATUSES = ['COMPLETED', 'INSUFFICIENT_INFORMATION', 'FAILED'] as const;

/** LLM output schema for the AI-Enhanced Brief (SDS §8.3). */
export const aiBriefSchema = z.object({
  status: z.enum(AI_STATUSES),
  reason: z.string().max(2000),
  missingInformation: z.array(z.string().max(500)).max(20),
  title: z.string().max(300),
  summary: z.string().max(5000),
  chronologicalFacts: z.array(z.string().max(2000)).max(40),
  supportRequested: z.string().max(3000),
  urgency: z.string().max(1000),
  legalReferences: z
    .array(
      z.object({
        entryId: z.string().max(200),
        instrument: z.string().max(300),
        article: z.string().max(200),
        relevance: z.string().max(1000),
      }),
    )
    .max(10),
  notes: z.string().max(3000),
});
/** The AI brief as returned to the client and stored in a referral, with the language it is written in. */
export const aiBriefStoredSchema = aiBriefSchema.extend({ language: z.enum(['am', 'en']) });
export type AiBrief = z.infer<typeof aiBriefStoredSchema>;

export interface BriefOptions {
  /** The package the briefs were built from (values for SHARED fields only). */
  fields: PackageField[];
  structuredOriginal: StructuredBrief;
  aiEnhanced: AiBrief;
  /** Present only when aiEnhanced.status is COMPLETED. */
  briefToken: string | null;
  fieldsShared: string[];
}

export interface ReferralPackage {
  version: 1;
  category: 'LEGAL' | 'HEALTHCARE' | 'PSYCHOSOCIAL' | 'PROTECTION';
  provider: { id: string; name: string; type: 'ORGANIZATION' | 'INDIVIDUAL' };
  submissionMode: 'PARTNER_DASHBOARD' | 'MANUAL';
  fields: PackageField[];
  brief?:
    | { version: 'STRUCTURED_ORIGINAL'; structured: StructuredBrief }
    | { version: 'AI_ENHANCED'; structured: StructuredBrief; ai: AiBrief };
}

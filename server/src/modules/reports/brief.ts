// Brief Service: Legal Referral Brief (SDS §8.3).
// Always produces the Structured Original (deterministic) and attempts the AI-Enhanced Brief.
// The LLM receives only shared, non-contact facts (SDS §8.4). Prompts and outputs are never logged.
import crypto from 'node:crypto';
import { env } from '../../env';
import { getLlm, LlmError } from '../../lib/llm';
import { retrieveLegal, type LegalEntry } from '../../lib/knowledge';
import { aiBriefSchema, aiBriefStoredSchema, type AiBrief, type PackageField } from '../../shared/referral';
import type { ReferralContext } from '../referrals/package';

/** Fields never sent to the LLM even when shared: legal name and contact details (SDS §8.4). */
const NEVER_TO_LLM = new Set(['fullName', 'safeContact']);
const WITHHELD_TEXT = 'Withheld by survivor';

export const AI_REASON_UNAVAILABLE = 'AI_UNAVAILABLE';
export const AI_REASON_FAILED = 'AI_GENERATION_FAILED';

function emptyBrief(status: AiBrief['status'], reason: string, language: 'am' | 'en'): AiBrief {
  return {
    status, reason, missingInformation: [], title: '', summary: '', chronologicalFacts: [],
    supportRequested: '', urgency: '', legalReferences: [], notes: '', language,
  };
}

/** JSON Schema given to the model (mirrors aiBriefSchema). */
const AI_BRIEF_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['status', 'reason', 'missingInformation', 'title', 'summary', 'chronologicalFacts', 'supportRequested', 'urgency', 'legalReferences', 'notes'],
  properties: {
    status: { type: 'string', enum: ['COMPLETED', 'INSUFFICIENT_INFORMATION', 'FAILED'] },
    reason: { type: 'string' },
    missingInformation: { type: 'array', items: { type: 'string' } },
    title: { type: 'string' },
    summary: { type: 'string' },
    chronologicalFacts: { type: 'array', items: { type: 'string' } },
    supportRequested: { type: 'string' },
    urgency: { type: 'string' },
    legalReferences: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['entryId', 'instrument', 'article', 'relevance'],
        properties: {
          entryId: { type: 'string' },
          instrument: { type: 'string' },
          article: { type: 'string' },
          relevance: { type: 'string' },
        },
      },
    },
    notes: { type: 'string' },
  },
} as const;

const SYSTEM_PROMPT = `You prepare a formal Legal Referral Brief that a survivor of gender-based violence in Ethiopia is sending, with her consent, to a legal-aid provider. You organise and formalise her own information; you do not judge it.

Rules:
- Use only the facts provided in the input. Never invent or infer dates, names, places, events or laws.
- Any field marked "${WITHHELD_TEXT}" must be rendered exactly as "${WITHHELD_TEXT}" if you mention it. Do not guess its content.
- Tailor the wording to the provider's legal focus and intake requirements, without adding facts.
- legalReferences may only use entries from the provided legal knowledge base, citing their exact entryId. If the list is empty or none is relevant, return an empty array. Never cite law from memory.
- Do not give legal advice, assess credibility, or judge eligibility. Neutral, respectful, plain formal language.
- If the facts are too thin to organise into a brief, return status "INSUFFICIENT_INFORMATION", explain why in "reason", list what is missing in "missingInformation", and leave the other text fields empty.
- Otherwise return status "COMPLETED" with an empty "missingInformation" and "reason".
- chronologicalFacts: short factual statements in time order, from her information only.
- Write every text field in the requested output language.`;

function factsForLlm(fields: PackageField[]) {
  const facts: Record<string, unknown> = {};
  for (const f of fields) {
    if (NEVER_TO_LLM.has(f.key)) continue;
    facts[f.key] = f.state === 'SHARED' ? f.value ?? null : WITHHELD_TEXT;
  }
  return facts;
}

function retrievalTerms(ctx: ReferralContext, fields: PackageField[]): string[] {
  const shared = (key: string) => fields.find((f) => f.key === key && f.state === 'SHARED')?.value;
  const terms: string[] = [ctx.issue.issueType.replace(/_/g, ' '), ...ctx.provider.legalFocus];
  for (const key of ['purpose', 'desiredOutcomes']) {
    const v = shared(key);
    if (Array.isArray(v)) terms.push(...v.map((x) => String(x).replace(/_/g, ' ')));
  }
  const perpetrator = shared('perpetrator') as { relationship?: string | null } | undefined;
  if (perpetrator?.relationship) terms.push(perpetrator.relationship.replace(/_/g, ' '));
  const narrative = shared('narrative');
  if (typeof narrative === 'string') terms.push(narrative);
  return terms;
}

/** Brief language: her preferred language when the provider works in it, otherwise English. */
export function briefLanguage(ctx: ReferralContext): 'am' | 'en' {
  return ctx.provider.languages.includes(ctx.user.preferredLanguage) ? ctx.user.preferredLanguage : 'en';
}

export async function generateAiBrief(ctx: ReferralContext, fields: PackageField[]): Promise<AiBrief> {
  const language = briefLanguage(ctx);
  const llm = getLlm();
  if (!llm) return emptyBrief('FAILED', AI_REASON_UNAVAILABLE, language);

  const entries: LegalEntry[] = retrieveLegal(retrievalTerms(ctx, fields));
  const allowed = new Map(entries.map((e) => [e.id, e]));
  const input = {
    outputLanguage: language === 'am' ? 'Amharic' : 'English',
    provider: {
      name: ctx.provider.name,
      legalFocus: ctx.provider.legalFocus,
      intakeRequirements: ctx.provider.intakeRequirements ?? '',
    },
    survivorInformation: factsForLlm(fields),
    legalKnowledgeBase: entries.map((e) => ({ entryId: e.id, instrument: e.instrument, article: e.article, summary: e.summaryPlain })),
  };

  // Schema-validated, one retry (SDS §8.3).
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await llm.generateJson({
        system: SYSTEM_PROMPT,
        user: `Prepare the brief from this JSON input:\n${JSON.stringify(input)}`,
        jsonSchema: AI_BRIEF_JSON_SCHEMA,
      });
      const parsed = aiBriefSchema.safeParse(raw);
      if (!parsed.success) continue;
      // Reject any legal reference not in the retrieved IN_FORCE set.
      if (parsed.data.legalReferences.some((r) => !allowed.has(r.entryId))) continue;
      const brief = parsed.data;
      return {
        ...brief,
        // Instrument and article always come from the curated entry, never from the model.
        legalReferences: brief.legalReferences.map((r) => ({
          ...r,
          instrument: allowed.get(r.entryId)!.instrument,
          article: allowed.get(r.entryId)!.article,
        })),
        missingInformation: brief.status === 'COMPLETED' ? [] : brief.missingInformation,
        language,
      };
    } catch (err) {
      if (err instanceof LlmError && err.code === 'REFUSED') break;
    }
  }
  return emptyBrief('FAILED', AI_REASON_FAILED, language);
}

// ---------------------------------------------------------------------------
// Brief token: proves at send time that the AI brief is the one the server generated, for the same
// inputs and the same shared fields. Any edit or untick makes it stale.
// ---------------------------------------------------------------------------

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

interface TokenBinding {
  userId: string;
  reportId: string;
  providerId: string;
  fieldsShared: string[];
  updatedAt: Date[];
}

function mac(binding: TokenBinding, brief: AiBrief, exp: number): string {
  const canonical = JSON.stringify(aiBriefStoredSchema.parse(brief));
  const briefHash = crypto.createHash('sha256').update(canonical).digest('hex');
  const data = JSON.stringify([
    binding.userId, binding.reportId, binding.providerId, binding.fieldsShared,
    binding.updatedAt.map((d) => d.toISOString()), briefHash, exp,
  ]);
  return crypto.createHmac('sha256', env.SESSION_SECRET).update(`brief:${data}`).digest('base64url');
}

export function signBrief(binding: TokenBinding, brief: AiBrief): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  return `${exp}.${mac(binding, brief, exp)}`;
}

export function verifyBrief(binding: TokenBinding, brief: AiBrief, token: string | undefined): boolean {
  if (!token) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = Buffer.from(mac(binding, brief, exp));
  const given = Buffer.from(sig);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

export function tokenBinding(ctx: ReferralContext, fieldsShared: string[]): TokenBinding {
  return {
    userId: ctx.user.id,
    reportId: ctx.report!.id,
    providerId: ctx.provider.id,
    fieldsShared,
    updatedAt: [ctx.profile.updatedAt, ctx.issue.updatedAt, ctx.report!.updatedAt],
  };
}

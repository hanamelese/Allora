// Consent and referral engine (SDS §7.7). Survivor endpoints.
import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { decryptField, decryptJson, encryptJson } from '../../lib/crypto';
import { referralConsentSchema, referralPreviewSchema } from '../../shared/fields';
import { aiBriefStoredSchema, CONSENT_WORDING_VERSION, type ReferralPackage } from '../../shared/referral';
import { buildPackageFields, buildStructuredOriginal, loadReferralContext, sharedOptionalKeys, type ReferralContext } from './package';
import { tokenBinding, verifyBrief } from '../reports/brief';

export const referralsRouter = Router();
const survivor = requireRole('SURVIVOR');

function packageHeader(ctx: ReferralContext) {
  return {
    version: 1 as const,
    category: ctx.category,
    provider: { id: ctx.provider.id, name: ctx.provider.name, type: ctx.provider.type },
    submissionMode: ctx.provider.submissionMode,
  };
}

referralsRouter.get(
  '/referrals',
  survivor,
  asyncHandler(async (req, res) => {
    const referrals = await prisma.referral.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        category: true,
        status: true,
        submissionMode: true,
        issueId: true,
        reportId: true,
        createdAt: true,
        updatedAt: true,
        provider: { select: { id: true, name: true, type: true } },
        // The latest partner response with a message, for the dashboard.
        updates: {
          where: { messageToSurvivor: { not: null } },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { status: true, messageToSurvivor: true, createdAt: true },
        },
      },
    });
    res.json(
      referrals.map(({ updates, ...r }) => ({
        ...r,
        latestUpdate: updates[0] ? { ...updates[0], messageToSurvivor: decryptField(updates[0].messageToSurvivor) } : null,
      })),
    );
  }),
);

/** Exact Referral Package she would send; writes nothing. */
referralsRouter.post(
  '/referrals/preview',
  survivor,
  asyncHandler(async (req, res) => {
    const input = referralPreviewSchema.parse(req.body);
    const ctx = await loadReferralContext({ userId: req.user!.id, ...input });
    const fields = buildPackageFields(ctx, input.fieldsShared);
    const pkg: ReferralPackage = { ...packageHeader(ctx), fields };
    res.json({ package: pkg, fieldsShared: sharedOptionalKeys(fields), wordingVersion: CONSENT_WORDING_VERSION });
  }),
);

/**
 * Creates a Referral in one transaction (SDS §7.7): validates the explicit consent payload, builds the
 * package excluding every withheld or unticked field, stores the ConsentRecord and the encrypted
 * payload snapshot, and writes AuditEvents.
 */
referralsRouter.post(
  '/referrals',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const input = referralConsentSchema.parse(req.body);
    if (input.wordingVersion !== CONSENT_WORDING_VERSION) throw new HttpError(409, 'CONSENT_WORDING_OUTDATED');
    const ctx = await loadReferralContext({ userId, ...input });
    const fields = buildPackageFields(ctx, input.fieldsShared);
    const shared = sharedOptionalKeys(fields);
    const pkg: ReferralPackage = { ...packageHeader(ctx), fields };

    if (ctx.category === 'LEGAL') {
      const structured = buildStructuredOriginal(fields);
      if (input.briefVersion === 'AI_ENHANCED') {
        const ai = aiBriefStoredSchema.safeParse(input.aiBrief);
        if (!ai.success || ai.data.status !== 'COMPLETED') throw new HttpError(400, 'BRIEF_INVALID');
        // The AI text must be exactly what the server generated for these inputs and these fields.
        if (!verifyBrief(tokenBinding(ctx, shared), ai.data, input.briefToken)) throw new HttpError(409, 'BRIEF_STALE');
        pkg.brief = { version: 'AI_ENHANCED', structured, ai: ai.data };
      } else if (input.briefVersion === 'STRUCTURED_ORIGINAL') {
        pkg.brief = { version: 'STRUCTURED_ORIGINAL', structured };
      } else {
        throw new HttpError(400, 'BRIEF_VERSION_REQUIRED');
      }
    } else if (input.briefVersion !== 'NONE') {
      throw new HttpError(400, 'BRIEF_NOT_APPLICABLE');
    }

    const status = ctx.provider.submissionMode === 'MANUAL' ? 'PENDING_MANUAL_DELIVERY' : 'SENT';
    const allShared = fields.filter((f) => f.state === 'SHARED').map((f) => f.key);

    const referral = await prisma.$transaction(async (tx) => {
      const duplicate = await tx.referral.findFirst({
        where: {
          userId,
          providerId: ctx.provider.id,
          issueId: ctx.issue.id,
          reportId: ctx.report?.id ?? null,
          status: { notIn: ['WITHDRAWN', 'CLOSED'] },
        },
        select: { id: true },
      });
      if (duplicate) throw new HttpError(409, 'REFERRAL_ALREADY_ACTIVE');

      // Consent is per provider and per purpose: a new record for every referral.
      const consent = await tx.consentRecord.create({
        data: { userId, providerId: ctx.provider.id, fieldsShared: allShared, wordingVersion: input.wordingVersion },
      });
      const created = await tx.referral.create({
        data: {
          userId,
          providerId: ctx.provider.id,
          category: ctx.category,
          issueId: ctx.issue.id,
          reportId: ctx.report?.id ?? null,
          consentId: consent.id,
          submissionMode: ctx.provider.submissionMode,
          payload: encryptJson(pkg),
          briefVersion: pkg.brief?.version ?? 'NONE',
          status,
        },
      });
      await tx.referralUpdate.create({ data: { referralId: created.id, actorUserId: userId, status } });
      if (ctx.report) await tx.report.update({ where: { id: ctx.report.id }, data: { status: 'REFERRED' } });
      await audit(userId, 'CONSENT_GRANTED', 'ConsentRecord', consent.id, tx);
      await audit(userId, 'REFERRAL_CREATED', 'Referral', created.id, tx);
      return created;
    });

    res.status(201).json({ id: referral.id, status: referral.status, submissionMode: referral.submissionMode });
  }),
);

referralsRouter.get(
  '/referrals/:id',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    // Authorization: the survivor owns it.
    const r = await prisma.referral.findFirst({
      where: { id: req.params.id, userId },
      include: {
        provider: { select: { id: true, name: true, type: true, contactChannels: true } },
        consent: { select: { grantedAt: true, withdrawnAt: true, status: true, fieldsShared: true, wordingVersion: true } },
        updates: { orderBy: { createdAt: 'asc' }, select: { status: true, messageToSurvivor: true, createdAt: true, actorUserId: true } },
      },
    });
    if (!r) throw new HttpError(404, 'NOT_FOUND');
    res.json({
      id: r.id,
      category: r.category,
      status: r.status,
      submissionMode: r.submissionMode,
      briefVersion: r.briefVersion,
      issueId: r.issueId,
      reportId: r.reportId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      provider: r.provider,
      consent: r.consent,
      package: decryptJson<ReferralPackage>(r.payload),
      updates: r.updates.map((u) => ({
        status: u.status,
        createdAt: u.createdAt,
        messageToSurvivor: decryptField(u.messageToSurvivor),
        fromProvider: u.actorUserId !== null && u.actorUserId !== userId,
      })),
    });
  }),
);

/** Withdrawal (SDS §7.7): status WITHDRAWN, consent withdrawn, partner access to the payload revoked. */
referralsRouter.post(
  '/referrals/:id/withdraw',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const r = await prisma.referral.findFirst({ where: { id: req.params.id, userId }, select: { id: true, status: true, consentId: true } });
    if (!r) throw new HttpError(404, 'NOT_FOUND');
    if (r.status === 'WITHDRAWN') throw new HttpError(409, 'ALREADY_WITHDRAWN');
    await prisma.$transaction(async (tx) => {
      await tx.referral.update({ where: { id: r.id }, data: { status: 'WITHDRAWN' } });
      await tx.consentRecord.update({ where: { id: r.consentId }, data: { status: 'WITHDRAWN', withdrawnAt: new Date() } });
      await tx.referralUpdate.create({ data: { referralId: r.id, actorUserId: userId, status: 'WITHDRAWN' } });
      await audit(userId, 'REFERRAL_WITHDRAWN', 'Referral', r.id, tx);
      await audit(userId, 'CONSENT_WITHDRAWN', 'ConsentRecord', r.consentId, tx);
    });
    res.json({ id: r.id, status: 'WITHDRAWN' });
  }),
);

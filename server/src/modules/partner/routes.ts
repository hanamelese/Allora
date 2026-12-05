// Partner Dashboard: referral inbox and status updates (SDS §7.6, minimum for Phase 2).
import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { decryptJson, encryptField } from '../../lib/crypto';
import { partnerStatusSchema, REFERRAL_STATUSES } from '../../shared/fields';
import type { ReferralPackage } from '../../shared/referral';

export const partnerRouter = Router();
const staff = requireRole('PROVIDER_STAFF');

/** Staff only ever see referrals sent to their own provider through the Partner Dashboard. */
async function staffProviderId(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { providerId: true } });
  if (!user?.providerId) throw new HttpError(403, 'NO_PROVIDER');
  return user.providerId;
}

function scope(providerId: string, id?: string): Prisma.ReferralWhereInput {
  return { providerId, submissionMode: 'PARTNER_DASHBOARD', ...(id ? { id } : {}) };
}

function aliasOf(payload: string): string | null {
  const pkg = decryptJson<ReferralPackage>(payload);
  const alias = pkg.fields.find((f) => f.key === 'alias' && f.state === 'SHARED')?.value;
  return typeof alias === 'string' ? alias : null;
}

partnerRouter.get(
  '/partner/referrals',
  staff,
  asyncHandler(async (req, res) => {
    const providerId = await staffProviderId(req.user!.id);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    if (status && !(REFERRAL_STATUSES as readonly string[]).includes(status)) throw new HttpError(400, 'INVALID_STATUS');
    const rows = await prisma.referral.findMany({
      where: { ...scope(providerId), ...(status ? { status: status as (typeof REFERRAL_STATUSES)[number] } : {}) },
      orderBy: { createdAt: 'desc' },
      select: { id: true, category: true, status: true, briefVersion: true, createdAt: true, updatedAt: true, payload: true },
    });
    res.json(
      rows.map(({ payload, ...r }) =>
        // A withdrawn referral disappears from the inbox content: no alias, no package.
        r.status === 'WITHDRAWN' ? { ...r, withdrawn: true, alias: null } : { ...r, withdrawn: false, alias: aliasOf(payload) },
      ),
    );
  }),
);

partnerRouter.get(
  '/partner/referrals/:id',
  staff,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const providerId = await staffProviderId(userId);
    const r = await prisma.referral.findFirst({
      where: scope(providerId, req.params.id),
      select: { id: true, category: true, status: true, briefVersion: true, createdAt: true, updatedAt: true, payload: true },
    });
    if (!r) throw new HttpError(404, 'NOT_FOUND');
    const { payload, ...meta } = r;
    if (r.status === 'WITHDRAWN') return res.json({ ...meta, withdrawn: true, package: null });
    await audit(userId, 'REFERRAL_VIEWED', 'Referral', r.id);
    // Only the consented Referral Package (and the Legal Referral Brief when LEGAL).
    res.json({ ...meta, withdrawn: false, package: decryptJson<ReferralPackage>(payload) });
  }),
);

partnerRouter.post(
  '/partner/referrals/:id/status',
  staff,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const providerId = await staffProviderId(userId);
    const { status, messageToSurvivor } = partnerStatusSchema.parse(req.body);
    const r = await prisma.referral.findFirst({ where: scope(providerId, req.params.id), select: { id: true, status: true } });
    if (!r) throw new HttpError(404, 'NOT_FOUND');
    if (r.status === 'WITHDRAWN') throw new HttpError(409, 'REFERRAL_WITHDRAWN');
    if (r.status === 'CLOSED') throw new HttpError(409, 'REFERRAL_CLOSED');
    await prisma.$transaction(async (tx) => {
      await tx.referral.update({ where: { id: r.id }, data: { status } });
      await tx.referralUpdate.create({
        data: { referralId: r.id, actorUserId: userId, status, messageToSurvivor: encryptField(messageToSurvivor) },
      });
      await audit(userId, 'REFERRAL_STATUS_CHANGED', 'Referral', r.id, tx);
    });
    res.json({ id: r.id, status });
  }),
);

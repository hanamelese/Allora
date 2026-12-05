import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { decryptField } from '../../lib/crypto';

// Phase 1: read-only list for My Dashboard. Creation, preview and withdrawal arrive in Phase 2.
export const referralsRouter = Router();
const survivor = requireRole('SURVIVOR');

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
        createdAt: true,
        updatedAt: true,
        provider: { select: { id: true, name: true, type: true } },
        updates: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true, messageToSurvivor: true, createdAt: true } },
      },
    });
    res.json(
      referrals.map(({ updates, ...r }) => ({
        ...r,
        latestUpdate: updates[0]
          ? { ...updates[0], messageToSurvivor: decryptField(updates[0].messageToSurvivor) }
          : null,
      })),
    );
  }),
);

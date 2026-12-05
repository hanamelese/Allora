// Provider listing for survivors (SDS §9 `GET /providers`). Deterministic filter only; only VERIFIED
// providers are ever listed. Ranking and "why this match" belong to the Matching Service (Phase 4).
import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/http';
import { requireRole } from '../../lib/session';
import { ISSUE_TYPES, LANGUAGES, REGIONS, SERVICE_CATEGORIES } from '../../shared/fields';

export const providersRouter = Router();
const survivor = requireRole('SURVIVOR');

const querySchema = z.object({
  category: z.enum(SERVICE_CATEGORIES),
  region: z.enum(REGIONS).optional().or(z.literal('').transform(() => undefined)),
  language: z.enum(LANGUAGES).optional().or(z.literal('').transform(() => undefined)),
  openNow: z.enum(['true', 'false']).optional(),
  issueType: z.enum(ISSUE_TYPES).optional(),
});

type Hours = Record<string, { open: string; close: string } | null>;
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** Open-now check in Ethiopian time (UTC+3, no daylight saving). */
export function isOpenNow(hours: Hours, now = new Date()): boolean {
  const local = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const slot = hours?.[DAYS[local.getUTCDay()]];
  if (!slot) return false;
  const hhmm = `${String(local.getUTCHours()).padStart(2, '0')}:${String(local.getUTCMinutes()).padStart(2, '0')}`;
  return hhmm >= slot.open && hhmm < slot.close;
}

providersRouter.get(
  '/providers',
  survivor,
  asyncHandler(async (req, res) => {
    const q = querySchema.parse(req.query);
    const where: Prisma.ProviderWhereInput = {
      verificationStatus: 'VERIFIED',
      categories: { has: q.category },
      ...(q.region ? { region: q.region } : {}),
      ...(q.language ? { languages: { has: q.language } } : {}),
      ...(q.issueType ? { issueTypesServed: { has: q.issueType } } : {}),
    };
    const providers = await prisma.provider.findMany({
      where,
      orderBy: { name: 'asc' },
      select: {
        id: true, type: true, name: true, categories: true, description: true, region: true, city: true,
        addressNote: true, contactChannels: true, workingHours: true, languages: true, issueTypesServed: true,
        legalFocus: true, isVolunteer: true, submissionMode: true,
      },
    });
    const list = q.openNow === 'true' ? providers.filter((p) => isOpenNow(p.workingHours as Hours)) : providers;
    res.json(list);
  }),
);

import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { clearSession, requireRole } from '../../lib/session';
import { decryptFields, encryptFields, PROFILE_ENCRYPTED } from '../../lib/crypto';
import { profileAnonymitySchema, profileInputSchema } from '../../shared/fields';

export const profileRouter = Router();
const survivor = requireRole('SURVIVOR');

async function loadProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true } });
  if (!user) throw new HttpError(404, 'NOT_FOUND');
  const profile = user.profile ?? (await prisma.survivorProfile.create({ data: { userId } }));
  const { userId: _omit, ...rest } = decryptFields(profile, PROFILE_ENCRYPTED);
  return { ...rest, alias: user.alias, preferredLanguage: user.preferredLanguage };
}

profileRouter.get(
  '/profile',
  survivor,
  asyncHandler(async (req, res) => {
    res.json(await loadProfile(req.user!.id));
  }),
);

profileRouter.put(
  '/profile',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { alias, preferredLanguage, ...profileFields } = profileInputSchema.parse(req.body);
    const data = encryptFields({ ...profileFields, preferredLanguage }, PROFILE_ENCRYPTED);
    try {
      await prisma.$transaction(async (tx) => {
        await tx.user.update({ where: { id: userId }, data: { alias, preferredLanguage } });
        await tx.survivorProfile.upsert({
          where: { userId },
          create: { userId, ...data },
          update: data,
        });
        await audit(userId, 'PROFILE_UPDATED', 'SurvivorProfile', userId, tx);
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new HttpError(409, 'ALIAS_TAKEN');
      }
      throw e;
    }
    res.json(await loadProfile(userId));
  }),
);

profileRouter.put(
  '/profile/anonymity',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { anonymity } = profileAnonymitySchema.parse(req.body);
    await prisma.survivorProfile.upsert({
      where: { userId },
      create: { userId, anonymity },
      update: { anonymity },
    });
    await audit(userId, 'ANONYMITY_UPDATED', 'SurvivorProfile', userId);
    res.json(await loadProfile(userId));
  }),
);

profileRouter.delete(
  '/account',
  survivor,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    await prisma.user.delete({ where: { id: userId } });
    await audit(null, 'ACCOUNT_DELETED', 'User', userId);
    clearSession(res);
    res.status(204).end();
  }),
);

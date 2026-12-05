import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { audit } from '../../lib/audit';
import { asyncHandler, HttpError } from '../../lib/http';
import { clearSession, setSession } from '../../lib/session';
import { aliasSchema, LANGUAGES, passcodeSchema } from '../../shared/fields';

export const authRouter = Router();

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });

const registerSchema = z.object({
  alias: aliasSchema,
  passcode: passcodeSchema,
  preferredLanguage: z.enum(LANGUAGES),
});

const loginSchema = z.union([
  z.object({ alias: z.string().trim().min(1), passcode: z.string().min(1) }),
  z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) }),
]);

// Fixed hash used to keep timing similar when the account does not exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-passcode', 10);

authRouter.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(input.passcode, 12);
    try {
      const user = await prisma.user.create({
        data: {
          role: 'SURVIVOR',
          alias: input.alias,
          passwordHash,
          preferredLanguage: input.preferredLanguage,
          profile: { create: { preferredLanguage: input.preferredLanguage } },
        },
      });
      await audit(user.id, 'SAFE_ACCOUNT_CREATED', 'User', user.id);
      setSession(res, { id: user.id, role: user.role });
      res.status(201).json(await meFor(user.id));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new HttpError(409, 'ALIAS_TAKEN');
      }
      throw e;
    }
  }),
);

authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const isSurvivorLogin = 'alias' in input;
    const user = isSurvivorLogin
      ? await prisma.user.findUnique({ where: { alias: input.alias } })
      : await prisma.user.findUnique({ where: { email: input.email } });
    const secret = isSurvivorLogin ? input.passcode : input.password;
    const ok = await bcrypt.compare(secret, user?.passwordHash ?? DUMMY_HASH);
    // Survivors sign in with alias; staff and admin with email.
    const roleOk = user && (isSurvivorLogin ? user.role === 'SURVIVOR' : user.role !== 'SURVIVOR');
    if (!user || !ok || !roleOk) throw new HttpError(401, 'INVALID_CREDENTIALS');
    await audit(user.id, 'SIGNED_IN', 'User', user.id);
    setSession(res, { id: user.id, role: user.role });
    res.json(await meFor(user.id));
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearSession(res);
  res.status(204).end();
});

authRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    if (!req.user) throw new HttpError(401, 'UNAUTHENTICATED');
    const me = await meFor(req.user.id);
    if (!me) {
      clearSession(res);
      throw new HttpError(401, 'UNAUTHENTICATED');
    }
    res.json(me);
  }),
);

export async function meFor(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: { select: { region: true } },
      provider: { select: { id: true, name: true } },
      _count: { select: { issues: true } },
    },
  });
  if (!user) return null;
  return {
    id: user.id,
    role: user.role,
    alias: user.alias,
    preferredLanguage: user.preferredLanguage,
    onboarded: user.role === 'SURVIVOR' ? Boolean(user.profile?.region) && user._count.issues > 0 : true,
    provider: user.provider,
  };
}

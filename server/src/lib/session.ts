import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../env';

export const COOKIE_NAME = 'sb_session';
const MAX_AGE_SECONDS = 60 * 60 * 12;

export interface SessionUser {
  id: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

const secureCookie = env.APP_BASE_URL.startsWith('https://');

export function setSession(res: Response, user: SessionUser) {
  const token = jwt.sign({ role: user.role }, env.SESSION_SECRET, {
    subject: user.id,
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: secureCookie,
    maxAge: MAX_AGE_SECONDS * 1000,
    path: '/',
  });
}

export function clearSession(res: Response) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'strict', secure: secureCookie, path: '/' });
}

/** Reads the session cookie if present; never rejects. */
export function readSession(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    try {
      const payload = jwt.verify(token, env.SESSION_SECRET) as jwt.JwtPayload;
      if (payload.sub && payload.role) req.user = { id: payload.sub, role: payload.role as Role };
    } catch {
      /* invalid or expired: treat as signed out */
    }
  }
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'UNAUTHENTICATED' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'FORBIDDEN' });
    next();
  };
}

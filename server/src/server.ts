import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env, isProd } from './env';
import { prisma } from './lib/prisma';
import { errorHandler, requestLogger } from './lib/http';
import { readSession } from './lib/session';
import { injectAppConfig } from './lib/appConfig';
import { authRouter } from './modules/auth/routes';
import { profileRouter } from './modules/profile/routes';
import { issuesRouter } from './modules/issues/routes';
import { referralsRouter } from './modules/referrals/routes';
import { reportsRouter } from './modules/reports/routes';
import { providersRouter } from './modules/providers/routes';
import { partnerRouter } from './modules/partner/routes';
import { legalEntries } from './lib/knowledge';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        // index.html carries one small inline config script.
        'script-src': ["'self'", "'unsafe-inline'"],
        'media-src': ["'self'", 'blob:'],
        'upgrade-insecure-requests': env.APP_BASE_URL.startsWith('https://') ? [] : null,
      },
    },
    referrerPolicy: { policy: 'no-referrer' },
  }),
);
app.use(requestLogger);

const api = express.Router();
api.use(express.json({ limit: '200kb' }));
api.use(cookieParser());
api.use(readSession);
// Same-origin JSON only: reject cross-site form posts (CSRF hardening with SameSite=Strict).
api.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.headers['content-length'] !== '0' && !req.is('application/json')) {
    return res.status(415).json({ error: 'UNSUPPORTED_MEDIA_TYPE' });
  }
  next();
});
api.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

api.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'ok' });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'unreachable' });
  }
});
api.use('/auth', authRouter);
api.use(profileRouter);
api.use(issuesRouter);
api.use(referralsRouter);
api.use(reportsRouter);
api.use(providersRouter);
api.use(partnerRouter);
api.use((_req, res) => res.status(404).json({ error: 'NOT_FOUND' }));
api.use(errorHandler);

app.use('/api', api);

// Serve the built React app (production / Docker).
const clientDist = path.resolve(__dirname, '../../client/dist');
const indexPath = path.join(clientDist, 'index.html');
if (fs.existsSync(indexPath)) {
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  app.use(express.static(clientDist, { index: false, maxAge: isProd ? '7d' : 0 }));
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.type('html').send(injectAppConfig(indexHtml));
  });
}

legalEntries(); // load and validate the legal knowledge base once at start-up (logs counts only)

app.listen(env.PORT, () => {
  console.log(`[server] SafeBridge API listening on :${env.PORT}`);
});

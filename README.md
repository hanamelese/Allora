# SafeBridge Ethiopia

Hackathon prototype for confidential GBV reporting, referral connections and survivor safety protocols.
The design is specified in [docs/SDS.md](docs/SDS.md).

> **Prototype – use fictional information only.** All seeded providers and accounts are fictional.

## Status: Phase 1 (SDS §13)

| Area | State |
|---|---|
| Repo, Docker, Prisma schema (§5), seed (§12.4), i18n en/am, design system (§11) | Done |
| Safe Account (alias + passcode), Survivor Profile, Case Issues, Anonymity Preferences, onboarding stepper, My Dashboard | **Functional, persisted** |
| Partner and admin sign-in | Functional; their screens are UI shells |
| Service Hub, report wizard, provider cards, consent modal, referral preview, partner/admin screens, Help Assistant, voice controls | **UI-only shells with mock data** |

## Run with Docker

```bash
cp .env.example .env      # then set SESSION_SECRET, FIELD_ENCRYPTION_KEY, ADMIN_SEED_PASSWORD
docker compose up --build
```

Open http://localhost:3000.

On start, the container applies migrations (`prisma migrate deploy`). It seeds fictional data when `SEED_ON_START=true` (the seed is idempotent) and then starts the server.

Generate secrets:

```bash
openssl rand -base64 48   # SESSION_SECRET
openssl rand -base64 32   # FIELD_ENCRYPTION_KEY (must decode to 32 bytes)
```

### HTTPS (needed for the microphone in later phases)

Set `DOMAIN` and `APP_BASE_URL=https://<domain>` in `.env`, then:

```bash
docker compose --profile https up -d --build
```

## Local development

Local development needs Node 20+ and a running PostgreSQL 16.

```bash
npm install
# point DATABASE_URL in .env at your local database, e.g. postgresql://safebridge:safebridge@localhost:5432/safebridge
npm exec --workspace server -- prisma migrate deploy
npm run seed
npm run dev        # API on :3000, Vite on :5173 (proxies /api)
```

## Demo accounts (fictional, created by the seed)

| Role | Sign in at | Credentials |
|---|---|---|
| Admin | `/admin/login` | `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` from `.env` |
| Partner staff (Meskerem Legal Aid, fictional) | `/partner/login` | `staff1@meskerem-legal.example.org` / `Partner-Demo-2026` |
| Partner staff (Tesfa Counselling, fictional) | `/partner/login` | `staff2@tesfa-circle.example.org` / `Partner-Demo-2026` |
| Survivor | `/get-started` | Create a Safe Account with any alias |

## Team checklist before the demo

- `server/config/emergency.json`: add **verified** emergency numbers only (`"verified": true`). Unverified entries are never shown.
- `server/knowledge/legal/`: fill entries from official texts, confirm they are in force, and set `status: IN_FORCE`. Entries with `NEEDS_VERIFICATION` are never cited.
- `client/src/i18n/am.json`: Amharic strings need native-speaker review.

## Layout

```
client/   React 18 + Vite + Tailwind/shadcn UI, react-i18next (src/i18n/{en,am}.json)
server/   Express API, Prisma schema + migrations, config/, knowledge/
docs/     SDS.md
```

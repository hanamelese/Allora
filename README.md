# SafeBridge Ethiopia

Hackathon prototype for confidential GBV reporting, referral connections and survivor safety protocols.
The design is specified in [docs/SDS.md](docs/SDS.md).

> **Prototype – use fictional information only.** All seeded providers and accounts are fictional.

## Status: Phase 2 (SDS §13)

| Area | State |
|---|---|
| Repo, Docker, Prisma schema (§5), seed (§12.4), i18n en/am, design system (§11) | Done (Phase 1) |
| Safe Account, Survivor Profile, Case Issues, Anonymity Preferences, onboarding, My Dashboard | **Functional** (Phase 1) |
| Confidential GBV Reporting wizard (§7.4): report, legal-aid provider, Legal Referral Brief, preview, consent, send | **Functional** (Phase 2) |
| Brief Service (§8.3): Structured Original + AI-Enhanced Brief with fallback; legal knowledge base loader (§8.1) | **Functional** (Phase 2) |
| Consent and referral engine (§7.7): consent records, encrypted package snapshots, withdrawal | **Functional** (Phase 2) |
| Partner Dashboard inbox, referral detail and status updates with messages (§7.6) | **Functional** (Phase 2) |
| Healthcare/psychosocial/protection connections and matching, provider registration, admin console, partner listing edit, Help Assistant, voice | UI-only shells (Phases 3–4) |

### AI (optional)

Set `LLM_API_KEY` (Anthropic API key) and optionally `LLM_MODEL` (default `claude-opus-5-5`) in `.env` to enable the AI-Enhanced Brief.
Without a key, the brief step clearly says AI is unavailable and offers the Structured Original; everything else works.
The LLM never receives withheld or unticked fields, legal names or contact details, and only `IN_FORCE` knowledge-base entries can be cited.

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
| Partner staff (Tesfa Counselling, fictional; non-legal, no Phase 2 referrals) | `/partner/login` | `staff2@tesfa-circle.example.org` / `Partner-Demo-2026` |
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

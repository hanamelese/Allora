# SafeBridge Ethiopia – Software Design Specification (SDS)

BRUH-Enat Women’s Tech Innovation Hackathon 2026 · Track 1: Reporting GBV & Accessing Support · Version 1.0 (hackathon build) · 5 December 2026

## 1. Purpose and Scope

### 1.1 Purpose
This SDS defines what the team builds, how it is structured, and the technical choices made so that the product can be implemented in one sprint, dockerized, and deployed the same day. It is derived from the team’s agreed workflow and the earlier SafeBridge System Design Document (SDD v1.0). Where they differ, **this SDS wins**.

### 1.2 Hackathon aim
Demonstrate three things: **confidential reporting**, **referral connections**, and **survivor safety protocols**.

### 1.3 Capabilities in scope
1. **Confidential GBV Reporting** with legal-support request and an organization-tailored referral document.
2. **Connection to Healthcare, Psychosocial and Protection services** through matched provider listings and consent-based referrals.
3. **AI-powered Help Assistant** that guides women on where and how to seek help.
4. **Partner side**: registration and verification of organizations and individual professionals, a secure Partner Dashboard, and a manual referral process.
5. **Accessibility by voice**: voice input and read-back on every field, in Amharic and English.

### 1.4 Out of scope
Native mobile app, USSD/SMS, real emergency dispatch, real payments, languages other than Amharic and English, real survivor data, live integrations with external organizations’ own systems.

### 1.5 Prototype data rule (mandatory)
All demonstrations use **fictional or synthetic data only**. The UI shows a persistent “Prototype – use fictional information only” notice on every data-entry screen. All seeded providers are fictional.

## 2. Users and Roles

| Role | Description | Access |
|---|---|---|
| `SURVIVOR` | Woman or girl seeking support. Pseudonymous Safe Account. | Own profile, issues, reports, referrals, assistant. |
| `PROVIDER_STAFF` | Staff of a partner organization, or an individual verified professional (legal, healthcare, psychosocial, protection). | Own provider profile and referrals sent to that provider only. |
| `ADMIN` | Platform operator. | Verification queue, manual referral desk, provider records. Never reads survivor narratives outside referral payloads handled by the manual desk. |

Visitors (not signed in) may view the landing page and register as a provider.

## 3. Architecture

### 3.1 Style
A **modular monolith**: one Node.js (Express) API that also serves the built React app, one PostgreSQL database, packaged with Docker Compose. No microservices.

```
Browser (React SPA, light theme, i18n am/en, mic + audio playback)
   │ HTTPS (cookie session, JSON)
Express API  ── modules: auth · profile · issues · reports · providers ·
   │               referrals · consent · assistant · voice · partner · admin
   ├── PostgreSQL (Prisma)  + encrypted sensitive fields (AES-256-GCM)
   ├── Private upload volume (verification documents)
   ├── LLM provider (server-side only, behind an adapter)
   ├── Google Cloud Speech-to-Text (server-side)
   └── Microsoft Edge TTS (server-side)
```

### 3.2 Technology stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + TypeScript + Vite, React Router, TanStack Query, react-hook-form + zod, Tailwind CSS with shadcn/ui (Radix), lucide-react icons, framer-motion, react-i18next |
| Backend | Node.js 20, Express, TypeScript, zod validation, Prisma ORM |
| Database | PostgreSQL 16 |
| Auth | Cookie sessions (signed JWT, httpOnly, SameSite=Strict), bcryptjs password hashing |
| AI | LLM through an `LlmClient` adapter (default: Anthropic API via `@anthropic-ai/sdk`; model name from `LLM_MODEL`) |
| Speech-to-text | `@google-cloud/speech` (languages `am-ET`, `en-US`) |
| Text-to-speech | Microsoft Edge TTS through the `msedge-tts` package: `am-ET-MekdesNeural`, `am-ET-AmehaNeural`, plus one English voice |
| Packaging | Multi-stage Dockerfile + `docker-compose.yml` (app, db, optional Caddy for HTTPS) |

## 4. Terminology (use these names in code and UI)

| Term | Meaning |
|---|---|
| Safe Account | Pseudonymous login: alias + passcode. No email or phone required. |
| Survivor Profile | The woman’s reusable personal context (identity-light details, safe contact, preferences). |
| Case Issue | One incident or concern she records. A profile can hold several. |
| Anonymity Preference | Per-field choice to **Withhold** a field from referrals, documents and AI context. |
| Service Hub | Page after onboarding with the four service options. |
| My Dashboard | Her management area, opened from the profile pill in the top bar. |
| Provider | A verified organization or individual professional offering a service. |
| Service Category | `LEGAL`, `HEALTHCARE`, `PSYCHOSOCIAL`, `PROTECTION`. |
| Referral | A consented transfer of a Referral Package to one Provider. |
| Referral Package | The minimum data set sent in a referral, shown in preview before sending. |
| Consent Record | Stored proof of consent: recipient, fields shared, wording version, time, status. |
| Legal Referral Brief | Formal document prepared for a chosen legal-aid Provider. Two versions: **AI-Enhanced Brief** and **Structured Original**. |
| Help Assistant | The AI chat widget on every page. |

## 5. Data Model (Prisma entities)

All sensitive free-text and contact fields are encrypted at rest (field-level AES-256-GCM, key from `FIELD_ENCRYPTION_KEY`). `*` marks encrypted fields.

- **User**: id, role, alias (unique), passwordHash, preferredLanguage, createdAt. Provider staff users also have email and `providerId`.
- **SurvivorProfile**: userId, fullName*, ageRange, region, city, preferredLanguage, safeContactMethod, safeContactDetail*, safeContactTime, accessibilityNeeds[], supportNeeds[] (service categories), `anonymity` (JSON map fieldKey → `SHARE | WITHHOLD`), updatedAt.
- **CaseIssue**: id, userId, issueType, occurredOn, occurredPeriodNote, isOngoing, incidentRegion, incidentCity, incidentPlaceNote*, perpetratorRelationship, perpetratorDetails*, narrative*, healthConcern (bool) + healthConcernNote*, previousReport (none | police | other) + previousReportNote*, witnessesNote*, desiredOutcomes[], anonymity (JSON), status (`ACTIVE | ARCHIVED`), createdAt, updatedAt.
- **Report**: id, userId, issueId, purpose[], evidenceAvailable[] (described only, no uploads), previousLegalAction*, urgency, additionalStatement*, legalSupportRequested (bool), status (`DRAFT | READY | REFERRED`).
- **Provider**: id, type (`ORGANIZATION | INDIVIDUAL`), name, categories[], description, region, city, addressNote, lat/lng (optional), contactChannels (JSON: website, phone, email, inPerson), workingHours (JSON per weekday), languages[], issueTypesServed[], legalFocus[] (for LEGAL), intakeRequirements (text, used to tailor briefs), isVolunteer, submissionMode (`PARTNER_DASHBOARD | MANUAL`), agreementStatus (`NONE | RECORDED`), verificationStatus (`PENDING | VERIFIED | REJECTED`), verifiedAt.
- **VerificationDocument**: id, providerId, fileName, storedPath, mimeType, uploadedAt.
- **Referral**: id, userId, providerId, category, issueId, reportId?, consentId, submissionMode, payload* (JSON snapshot of the Referral Package), briefVersion (`NONE | AI_ENHANCED | STRUCTURED_ORIGINAL`), status, createdAt, updatedAt.
- **ConsentRecord**: id, userId, providerId, fieldsShared[], wordingVersion, grantedAt, withdrawnAt?, status (`GRANTED | WITHDRAWN`).
- **ReferralUpdate**: id, referralId, actorUserId, status, messageToSurvivor*, createdAt. This is how partners communicate responses.
- **AuditEvent**: id, actorUserId, action, entityType, entityId, createdAt. **Never** stores narratives or payloads.

Referral statuses: `SENT`, `PENDING_MANUAL_DELIVERY`, `DELIVERED_MANUALLY`, `RECEIVED`, `IN_REVIEW`, `SUPPORT_ARRANGED`, `UNABLE_TO_ASSIST`, `CLOSED`, `WITHDRAWN`.

## 6. Survivor Profile fields (intake and management)

Only deliberate questions. Every optional identifying field has a **Withhold** toggle (Anonymity Preference). Every field has help text and voice input/read-back.

**Profile step**

| Field | Required | Withholdable |
|---|---|---|
| Alias (name shown on the platform, not a legal name) | Yes | No |
| Preferred language (Amharic / English) | Yes | No |
| Region, city | Region yes | City yes |
| Full name | No | Yes |
| Age range | No | Yes |
| Safe contact method (none, phone, SMS, email, in person at a safe place) and detail, safe time | No | Yes |
| Accessibility needs (vision, hearing, mobility, cognitive, speech, low literacy) | No | Yes |
| Services I may need (legal, healthcare, psychosocial, protection) | No | No |

**Case Issue step** (repeatable)

| Field | Required | Withholdable |
|---|---|---|
| Type of violence (physical, sexual, psychological, economic, harmful traditional practice, online abuse, other) | Yes | No |
| What happened (narrative) | Yes | Yes |
| When it happened (date or approximate period) | No | Yes |
| Is it ongoing? | Yes | No |
| Where it happened (region, city, place note) | No | Yes |
| Relationship to the person who harmed her; details about that person | No | Yes |
| Health concern now (yes/no + note) | No | Yes |
| Previous report (none, police, other) + note | No | Yes |
| Witnesses (note) | No | Yes |
| What help she wants (outcomes) | No | No |

If “ongoing” is yes, show an urgent-safety panel with emergency contacts loaded from `server/config/emergency.json` (team fills in verified numbers; never hardcode unverified numbers).

**Management (My Dashboard)**: edit profile, add / edit / archive / delete Case Issues, change Anonymity Preferences per field plus a “Withhold all optional identifying fields” shortcut, view Reports and Referrals with status and partner responses, delete her whole account and data. Deleting an issue or account is permanent and states what stays with already-referred partners.

**Reuse rule**: every feature reads the profile and chosen Case Issue automatically. A feature only asks for its own extra fields.

## 7. Feature Specifications

### 7.1 Landing page
Light, polished hero with the platform promise, the three headline capabilities (**Confidential GBV reporting**, **Connect to legal, healthcare, psychosocial and protection services**, **AI-powered guidance on where and how to seek help**), a short “How it works” in 4 steps, a privacy and safety section (consent, minimum sharing, quick exit), a partner call-to-action (“Register as a partner or professional”), language switcher (አማርኛ / English), and a prominent **Get Started** button. Quick Exit button and Help Assistant are present.

### 7.2 Get Started, onboarding and top bar
Get Started leads to Safe Account creation (alias + passcode), then a stepper: **Profile**, then **Case Issue**, then review, then Service Hub. Returning users sign in at the same page. After onboarding, a **profile pill** (oval, alias initial + alias) sits in the top bar on every survivor page and opens My Dashboard.

### 7.3 Service Hub
Four large cards: **Confidential GBV Reporting**, **Healthcare**, **Psychosocial Support**, **Protection Services**. Each explains in one line what happens and that nothing is shared without consent.

### 7.4 Confidential GBV Reporting and legal support
Wizard steps:
1. **Select Confidential GBV Reporting** and choose which Case Issue to report (or add a new one).
2. **Report details** (feature-specific only): purpose (documentation, legal complaint, protection order, other), evidence available (described only), previous legal action, urgency, additional statement, and “Request legal support” (yes/no). Saving without requesting legal support leaves the Report as a draft in My Dashboard.
3. **Choose a legal-aid organization**: matched LEGAL provider cards (section 7.5 component).
4. **Referral document**: the Brief Service (section 8.3) produces the options shown side by side as tabs **AI-Enhanced Brief** and **Structured Original**.
   - If AI status is not `COMPLETED`, the UI states clearly why (insufficient information, or generation failed), shows what is missing, disables the AI tab, and asks: “Submit your own inputs, organized but not AI-enhanced?”
   - She chooses one version. She may edit nothing in the AI text; she can go back and edit her inputs and regenerate.
5. **Review and consent**: Referral Package preview (exact content, withheld fields shown as “Withheld by you”), consent modal, mode of submission shown, confirm.
6. **Sent**: neutral confirmation, status in My Dashboard.
7. **Provider side**: authorized staff receive the referral in the Partner Dashboard and arrange support, updating status and replying through the platform.

### 7.5 Connecting to Healthcare, Psychosocial and Protection services
Shared flow for each category (the legal step in 7.4 reuses it with `LEGAL`):
1. She picks a category and sees **matched Provider cards**. Only `VERIFIED` providers appear.
2. The Matching Service (section 8.2) ranks providers using her case, region and language, and shows a short “why this match” line.
3. Each card shows: name, type badge (Organization / Individual professional, Volunteer if applicable), categories, location (region, city, address note), working hours with open-now indicator, languages, and **how to connect** (website, phone, email, in person), plus a **Connect** button. Filters: region, language, open now, volunteer.
4. **Connect** opens the **consent modal**: who receives it, what fields will be shared, why, that she can decline or withdraw. Two buttons: **I consent** and **No, go back**. Nothing is preselected.
5. On consent, a **preview** shows the exact Referral Package and the **mode of submission** (Partner Dashboard, or Manual Referral). She can untick optional fields. **Send** completes it.
6. She sees status and partner responses in My Dashboard.

### 7.6 Partner side
**Registration (public)**: two forms: *Organization* and *Individual professional*. Fields: name, categories, description, region, city, address note, contact channels, working hours, languages, issue types served, volunteer yes/no, intake requirements (organizations), contact person name and email, password, and **career/registration document upload** (PDF, JPG, PNG, max 5 MB). Result: `PENDING` and not listed.

**Admin verification**: Admin Console queue shows pending applications with the uploaded document; Admin approves (sets `VERIFIED`, can mark agreement `RECORDED` and choose submission mode) or rejects with a reason. Only verified providers are listed and matched.

**Partner Dashboard** (`PROVIDER_STAFF`): referral inbox with status filters; referral detail shows only the consented Referral Package (and the Legal Referral Brief when LEGAL); actions: mark received, in review, support arranged, unable to assist, closed, each with an optional **message to survivor** (neutral wording, shown in her dashboard); edit own listing (location, hours, contacts, availability). A withdrawn referral immediately disappears from the inbox content and shows “Withdrawn by survivor”.

**Manual referral process**: if a provider’s `submissionMode` is `MANUAL`, the referral is saved with `PENDING_MANUAL_DELIVERY`. The Admin Console **Manual Referral Desk** lists them; Admin opens a printable Referral Package, delivers it through the provider’s confirmed channel, and marks it `DELIVERED_MANUALLY`. Survivor sees both states in neutral language.

**First prototype focus**: Partner Dashboard + Manual Referral. No other integrations.

### 7.7 Consent and referral engine
- A Referral is created only inside one transaction that (1) validates an explicit consent payload, (2) builds the Referral Package from the profile and issue **excluding every withheld or unticked field**, (3) stores the ConsentRecord and the payload snapshot, (4) writes an AuditEvent.
- Consent is per provider and per purpose. A different provider requires new consent.
- Withdrawal: survivor withdraws from My Dashboard; status becomes `WITHDRAWN`; partner access to the payload is revoked. The UI states that withdrawal cannot undo what a partner has already seen.
- Authorization check on every referral read: survivor owns it, or staff belongs to the target provider, or Admin acting through the Manual Referral Desk.

### 7.8 AI-powered Help Assistant
- A floating button (bottom-right) on **every page**, including landing, opens a side panel chat.
- Context supplied per request: current route and focused field, survivor’s non-withheld profile and issue summary (when signed in), a **system guide** (`server/knowledge/system-guide.md`), field help text, and retrieved entries from the Ethiopian legal knowledge base (section 8.1).
- Capabilities: explain what any field means, explain how the platform works, explain where and how to seek help, point to the right Service Hub option or provider listing using **navigation links only**.
- Hard rules: no diagnosis, no legal advice (states “general legal information, not legal advice”), no eligibility or credibility judgments, **never submits, edits or deletes anything and never contacts a provider**, never invents laws or services, admits when unsure, replies in the language she writes in (Amharic or English), keeps answers short and plain.
- Features: streaming replies (SSE), suggested question chips per page, “Ask about this field” (?) button on every field, microphone input, read-aloud on replies. Chat history is kept in browser memory only and is not stored on the server.

### 7.9 Voice input and read-back
- Every text field, textarea and the assistant input uses a `VoiceField` wrapper with a **microphone** button and a **speaker (read back)** button. Read-back is optional and reads the field’s current text; a second speaker option reads the field’s label and help text.
- **Speech-to-text**: browser `MediaRecorder` (WebM/Opus) records up to 60 seconds, posts to `POST /api/voice/stt` with language `am-ET` or `en-US`; server calls Google Cloud Speech-to-Text and returns the transcript, which is inserted into the field for her to review and edit.
- **Text-to-speech**: `POST /api/voice/tts` with text, language and voice; server uses Edge TTS and streams MP3. Amharic voices: **Mekdes** (`am-ET-MekdesNeural`) and **Ameha** (`am-ET-AmehaNeural`), selectable in a Voice popover (default Mekdes). English uses a configured English voice (`TTS_EN_VOICE`).
- Fallbacks: if STT or TTS fails, show a short message; typing always keeps working. Audio is never stored, and text sent to TTS and transcripts are never logged.
- Microphone access requires HTTPS in production (see section 12).

### 7.10 Survivor safety protocols (demonstrated)
1. **Quick Exit** button on every page: clears client storage and replaces the page with a neutral site (`QUICK_EXIT_URL`); a tooltip states it cannot guarantee removal of browser traces.
2. **Consent-first** sharing, minimum data, Anonymity Preferences, withdrawal.
3. **Neutral language** in every status, confirmation and partner message; no sensitive text in page titles.
4. **Idle lock** after `IDLE_LOCK_MINUTES` (default 10) shows a lock screen requiring the passcode; entered form data stays in memory.
5. **Honesty about limits**: privacy notice states what is stored and who can see it; never promises absolute anonymity.
6. **Urgent-safety panel** for ongoing risk.

## 8. AI Services Design

### 8.1 Legal knowledge base
A curated folder `server/knowledge/legal/` of markdown entries with front matter: `id, instrument, article, summaryPlain, sourceUrl, status (IN_FORCE | NEEDS_VERIFICATION), lastVerified`. The assistant and the Brief Service may **cite only entries with `status: IN_FORCE`**; they never cite from the model’s memory. Starter instruments for the team to populate from official texts and confirm in force before the demo: the FDRE Constitution, the Criminal Code (Proclamation No. 414/2004), the Revised Family Code (Proclamation No. 213/2000), and the Personal Data Protection Proclamation No. 1321/2024. Retrieval is simple keyword/tag scoring over the small curated set (no vector database).

### 8.2 Provider Matching Service
1. Deterministic filter: `verificationStatus = VERIFIED`, category match, issue type served, language overlap.
2. Deterministic score: same city > same region > other, open-now bonus, accepts digital referral bonus.
3. LLM re-rank of the top 8 using only: category, issue type, region/city, language, accessibility needs (if shared). **No narrative text is sent.** Output: ordered ids with a one-line reason each, validated against the candidate list.
4. If the LLM fails, return the deterministic order with generic reasons.

### 8.3 Brief Service (Legal Referral Brief)
Input: Case Issue, Report details, profile fields not withheld, selected LEGAL Provider (`legalFocus`, `intakeRequirements`), retrieved legal entries. Two outputs are always produced:
- **Structured Original** (deterministic server template, no AI): her own inputs arranged into formal sections: Summary, Survivor details shared, Incident details, Support requested, Urgency, Additional statement.
- **AI-Enhanced Brief** (LLM, JSON, schema-validated, one retry): same sections written formally, tailored to the organization’s focus and intake requirements, plus **Relevant legal references** drawn only from the retrieved `IN_FORCE` entries with their ids.

LLM output schema: `status: COMPLETED | INSUFFICIENT_INFORMATION | FAILED`, `reason`, `missingInformation[]`, `title`, `summary`, `chronologicalFacts[]`, `supportRequested`, `urgency`, `legalReferences[{entryId, instrument, article, relevance}]`, `notes`. Rules in the prompt: use only provided facts; never invent dates, names, places or laws; render withheld fields as “Withheld by survivor”; if facts are too thin to organize, return `INSUFFICIENT_INFORMATION`. Server rejects any `legalReferences` id not in the retrieved set. The UI follows the failure behaviour in section 7.4.

### 8.4 Data sent to the LLM provider
Only what each feature needs, never withheld fields, no passcodes, no contact details unless the Brief includes them by her choice. Prototype notice states AI is used. All AI features are optional: if the key is missing or the call fails, the rest of the platform works.

## 9. API Surface (all under `/api`, JSON, zod-validated)

| Area | Endpoints | Access |
|---|---|---|
| Health | `GET /health` | Public |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `GET /auth/me` | Public / session |
| Profile | `GET/PUT /profile`, `PUT /profile/anonymity`, `DELETE /account` | Survivor |
| Issues | `GET/POST /issues`, `PUT/DELETE /issues/:id` | Survivor |
| Providers | `GET /providers?category=&region=&language=&openNow=`, `POST /providers/match` | Survivor |
| Provider registration | `POST /providers/register` (multipart) | Public |
| Reports | `POST /reports`, `GET/PUT /reports/:id`, `POST /reports/:id/briefs` | Survivor |
| Referrals | `POST /referrals/preview`, `POST /referrals`, `GET /referrals`, `GET /referrals/:id`, `POST /referrals/:id/withdraw` | Survivor |
| Partner | `GET /partner/referrals`, `GET /partner/referrals/:id`, `POST /partner/referrals/:id/status`, `GET/PUT /partner/provider` | Provider staff |
| Admin | `GET /admin/applications`, `GET /admin/documents/:id`, `POST /admin/applications/:id/decision`, `GET /admin/manual-referrals`, `POST /admin/manual-referrals/:id/delivered` | Admin |
| Assistant | `POST /assistant/chat` (SSE) | Public and survivor (context only when signed in) |
| Voice | `POST /voice/stt`, `POST /voice/tts` | Public, rate-limited |

## 10. Security and Privacy

- Passwords hashed (bcryptjs); sessions in httpOnly SameSite=Strict cookies; CSRF mitigated by SameSite plus JSON-only content type; `helmet`, strict CORS (same origin), rate limiting on auth, voice and assistant routes.
- Role and ownership checks on every route; deny by default; Admin cannot browse survivor narratives.
- Field-level encryption for sensitive fields; secrets only in environment variables; no secrets in the repo.
- Logging: request metadata only. **Never** log bodies, narratives, transcripts, TTS text or LLM prompts.
- Uploads: type and size allow-list, stored on a private volume outside the web root, served only to Admin through an authenticated route.
- Data minimization: Referral Packages exclude withheld and unticked fields; AuditEvents hold no content.
- Prototype synthetic-data notice and seed-only providers.

## 11. UI and Design System

- **Theme**: light only. Background warm off-white `#FAFAF7`; surface white with soft shadows; primary deep teal `#0F766E`; accent soft violet `#7C6FD6` for AI elements; supportive rose `#F4A7B9` for highlights; text slate `#1E293B`; success, warning, danger in muted tones. Contrast must meet WCAG AA.
- **Type**: Plus Jakarta Sans for headings, Inter for body, **Noto Sans Ethiopic** for Amharic; minimum body size 16 px; the full UI works at 200% zoom.
- **Shape and motion**: rounded-2xl cards, pill (oval) controls including the profile pill, soft gradient hero with abstract bridge/light motif, subtle framer-motion transitions, respects reduced-motion.
- **Accessibility**: semantic HTML, labels on all fields, visible focus, keyboard-complete flows, large touch targets, icons paired with text, no colour-only meaning, plain-language copy.
- **Responsive**: mobile-first; works on low-end Android browsers; lightweight pages.
- **Bilingual**: all UI strings in `client/src/i18n/{en,am}.json`; Amharic translations flagged for native-speaker review.

### 11.1 Routes

| Area | Routes |
|---|---|
| Public | `/`, `/get-started`, `/partner/register` |
| Survivor | `/onboarding`, `/services`, `/dashboard`, `/report`, `/connect/:category`, `/referrals/:id` |
| Partner | `/partner/login`, `/partner`, `/partner/referrals/:id`, `/partner/listing` |
| Admin | `/admin/login`, `/admin`, `/admin/manual-referrals` |
| Global components | `TopBar` (logo, language, Voice popover, Quick Exit, profile pill), `HelpAssistant`, `VoiceField`, `ConsentModal`, `ReferralPreview`, `ProviderCard`, `PrototypeNotice` |

## 12. Repository, Docker and Deployment

### 12.1 Structure
```
/client            React app (Vite)
/server            Express API, Prisma schema, knowledge/, config/
/docs/SDS.md       this document
Dockerfile  docker-compose.yml  Caddyfile  .env.example  README.md
```
npm workspaces; `npm run dev` runs client and server; `npm run build`, `npm run seed`.

### 12.2 Docker
- Multi-stage `Dockerfile`: build client, build server, runtime `node:20-alpine` serving API and static client on port 3000.
- `docker-compose.yml`: `db` (postgres:16-alpine, named volume, healthcheck), `app` (depends on healthy db, env file, volume for uploads, read-only mount for Google credentials JSON), `caddy` (optional, automatic HTTPS for the domain).
- Container start: `prisma migrate deploy`, then optional seed when `SEED_ON_START=true`, then `node dist/server.js`.
- **HTTPS is required** for microphone access; use Caddy with a domain, or a host that terminates TLS (Render, Railway, Fly.io).
- Deploy today: `cp .env.example .env`, fill values, `docker compose up -d --build`.

### 12.3 Environment variables
`DATABASE_URL`, `SESSION_SECRET`, `FIELD_ENCRYPTION_KEY` (32-byte base64), `LLM_API_KEY`, `LLM_MODEL`, `GOOGLE_APPLICATION_CREDENTIALS`, `TTS_EN_VOICE`, `QUICK_EXIT_URL`, `IDLE_LOCK_MINUTES`, `SEED_ON_START`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `APP_BASE_URL`.

### 12.4 Seed data (all fictional)
One admin; 8 to 10 fictional providers covering every category, mixed Organization/Individual, mixed `PARTNER_DASHBOARD` and `MANUAL`, varied cities and hours; two partner staff logins; two pending applications for the verification demo; the legal knowledge base entries; `system-guide.md`.

## 13. Delivery Phases (one prompt each)

| Phase | Scope | Done when |
|---|---|---|
| 1. Foundation and frontends | Sections 3, 4, 5, 6, 11, 12; landing page; Safe Account and **functional** Survivor Profile intake and My Dashboard management; **UI-only shells** with mock data for Service Hub, report wizard, provider listings, consent modal, referral preview, partner and admin screens, Help Assistant widget, VoiceField controls | `docker compose up` works; landing to onboarding to dashboard works with real persistence; all other screens render |
| 2. Confidential GBV reporting | Sections 7.4, 7.7, 8.3 plus the referral engine, consent and Partner referral inbox needed to complete it | Full reporting-to-legal-referral flow works end to end with fallback behaviour |
| 3. AI Help Assistant | Sections 7.8, 7.9, 8.1 | Assistant works on every page with voice input/read-back across fields |
| 4. Service connections | Sections 7.5, 7.6, 8.2 plus provider registration, admin verification, partner dashboard, manual referral desk | Matching, consent, preview, send, partner response and manual delivery all work |

## 14. Assumptions and Decisions

- Survivor identity is a **pseudonymous Safe Account** (alias + passcode) so the profile can persist without collecting phone or email. This is a design decision added to make “profile and dashboard” possible.
- Provider staff and individual professionals share one role and one dashboard.
- Admin verification and the Manual Referral Desk are the minimum operations needed to make “verified partners” and “manual referral process” real.
- LLM provider is behind an adapter; Anthropic is the default, swappable by environment.
- Edge TTS is an unofficial endpoint: acceptable for the hackathon; browser speech synthesis is not used as a substitute.
- Legal content depends on the team populating and verifying the knowledge base; unverified entries are never cited.
- Emergency numbers are supplied by the team in config and must be verified before the demo.
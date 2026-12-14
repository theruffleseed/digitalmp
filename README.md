# Digital Constituency

Digital Constituency is an independent, non-partisan civic participation platform. It is designed to help people raise constituency issues, deliberate, participate in transparent decision processes, and follow up on public commitments.

The initial product is a **private, synthetic-data showcase**. It is not an official government service, election system, voter register, or legally binding voting platform.

## Project status

- Product requirements, democratic constitution, technical architecture, UI/UX specification, and implementation backlog: approved.
- Engineering foundation: in progress.
- Initial showcase constituency: P195 Bandar Kuching, Sarawak.
- Showcase activity: synthetic only; public officeholder details are sourced and clearly separated from simulated activity.
- Public launch, real citizen registration, production voting, and government integrations: not authorised.

## Technology

- Next.js 16 / React 19
- TypeScript
- Tailwind CSS v4
- PostgreSQL
- Prisma ORM 6
- Docker Compose for local PostgreSQL

Versions are declared in `package.json`. Keep dependencies deliberately small and review upgrades before adoption.

## Prerequisites

- Node.js 22 LTS
- npm
- Docker Engine / Docker Desktop (for local PostgreSQL)

## Resident prototype (P195)

The tenant-scoped resident experience is available at `/p195` once the app is running. The platform home at `/` lists the P195 tenant and links to `/adopt` and `/neutrality`.

P195 Bandar Kuching covers three DUN areas: **N.09 Padungan**, **N.10 Pending**, and **N.11 Batu Lintang**. The same code remains configuration-driven for future offices, but the showcase is now focused on the real P195 areas rather than a fictional second tenant.

It currently includes:

- neutral P195 tenant shell with English, Bahasa Melayu, and 中文;
- A / A+ / A++ text sizes and large touch targets;
- four-step report flow with photo, voice, text, and demo phone OTP;
- issue list, support with one-person-one-support, threshold progress, and escalation ladder;
- townhall RSVP, async resident views, proposals, and agreed-solution display;
- a resident updates inbox and an office notification outbox with dev delivery;
- seeded townhall and verified-response examples;
- My reports, Help, and About.

The database layer uses a Node Prisma client for local Next.js and a separate `workerd` client for the Cloudflare path. The Cloudflare client is not wired to the server actions yet; do not treat the Worker deployment as production-ready.

### Seed and demo OTP

Apply the tenant schema, generate both runtime clients, then seed the demo tenant:

```bash
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

The seed recreates the P195 demo tenant, three areas, synthetic residents, issues, supports, one townhall, and one verified response. It deletes the existing P195 tenant first; use it only for the showcase database.

In development, the demo OTP is `123456`. For a private production preview, set `DEMO_OTP_ENABLED=true` and optionally `DEMO_OTP_CODE`. Real SMS/WhatsApp delivery is not configured.

### Office console

Open `/office/p195`. In development, the demo office access code is `p195-office`; set `OFFICE_DEMO_CODE` and `OFFICE_COOKIE_SECRET` for a private preview. The console can schedule a townhall and publish a verified response, which updates the resident issue page.

In production the console uses Neon Auth:

- Sign in with a provisioned account at `/auth/sign-in`.
- The account email must exist in `PREVIEW_AUTH_EMAILS` and in `OfficeUser` for the tenant.
- Office roles are `ADMIN`, `MODERATOR`, and `RESPONDER`. Scheduling, responses, resolutions, and outbox delivery currently require `ADMIN` or `RESPONDER`.
- Actions are authorised inside the server action, not only by hiding UI.

The development demo cookie gate is disabled outside development/demo mode. It is not production authentication.

### Trust and safety

- Residents can flag an issue from the issue page.
- Comments open once an issue reaches the townhall stage.
- Comments can be posted, flagged, hidden, and restored.
- Office moderators can hide or restore issues and comments at `/office/p195/moderation`.
- Office moderators can resolve issue flags and comment flags, with audit notes.
- Office staff can publish a right of reply from the office issue page.
- Service-centre staff can create an **assisted report** at `/office/p195/assisted`, with resident consent. The issue is labelled “Submitted with help from the service centre.”
- A large-text **kiosk mode** is available at `/office/p195/kiosk`. It guides staff and the resident through category, area, description, consent, and a reference code, then resets for the next resident.
- The dashboard has an election-period freeze. While active, new townhall activations, responses, and resolutions are blocked.
- Residents can appeal a response with “Ask for another look”.
- The platform steward reviews flags, comment flags, appeals, and adoption applications at `/steward`. Demo code: `steward-demo`.
- Production steward access uses a Neon Auth account listed in `StewardUser`, outside the adopting office.

### Adoption applications

`/adopt` now accepts office applications. The steward reviews them at `/steward`. Approval is recorded in the database; tenant provisioning remains manual after boundary and office verification.

### Notifications

Residents see their updates in **My reports** (`/p195/my`). Office staff can review pending messages at `/office/p195/notifications`.

Delivery:

- Phone numbers are stored encrypted (`NOTIFICATION_ENCRYPTION_KEY`), not as plaintext.
- With no Twilio credentials, the outbox uses **dev delivery**: it logs a masked message and marks it sent. No external message is sent.
- Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM`, and/or `TWILIO_WHATSAPP_FROM` to use Twilio SMS/WhatsApp.
- “Send now” delivers one message; “Send all pending” delivers up to 50.
- `POST /api/notifications/dispatch` is a token-protected cron endpoint. Send `x-dispatch-token: $NOTIFICATION_DISPATCH_TOKEN`.
- The manual “Mark sent” action remains for offline testing.

## Research and copy review

- `docs/research/copy-review-kit.md` — instructions for BM/中文 native reviewers.
- `docs/research/i18n-review.csv` — every resident-facing string, generated from the dictionary.
- `docs/research/usability-test-plan.md` — 12-resident protocol, tasks, scripts, metrics.
- `docs/research/pilot-readiness.md` — product, security, data, operations, and governance gates.
- `docs/ux/next-iteration-plan.md` — adaptive home, first-run setup, OTP relief, townhall ticket, comments, and copy changes.

Regenerate the copy-review CSV after changing strings:

```bash
npm run i18n:review
```

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Start PostgreSQL:

   ```bash
   docker compose up -d db
   ```

4. Generate the Prisma client:

   ```bash
   npx prisma generate
   ```

5. Start the application:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

The local issue agenda demonstration supports browsing, filtering, in-memory example submissions, reversible demo support toggles, and an offline electoral boundary map for P195 and its three DUN seats. Linked townhall, vote and mandate pages demonstrate structured discussion, a non-binding simulated choice and an accountability timeline with synthetic content; a transparency page labels public sources and demo limits. Selections and discussion activity are not saved or sent to a server.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

A lockfile, automated test suite, and CI workflow will be added as part of the next foundation increments. Do not treat this scaffold as production-ready until those checks and security gates are in place.

## Repository workflow

- Work on a short-lived feature or chore branch.
- Open a pull request into `main`.
- Include purpose, implementation notes, test evidence, risks, and screenshots where relevant.
- Do not merge without explicit human review and approval.
- Do not deploy without explicit owner approval.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Non-negotiable safeguards

- Use synthetic participation and activity data in development and showcase environments. Public officeholder information must be source-labelled and must not imply real actions or endorsement.
- Never commit secrets, credentials, private keys, personal identity documents, or production data.
- Do not connect to government systems or voter registers without explicit authorisation and legal review.
- Simulated voting must be clearly labelled and must never be represented as a secure or binding election.
- Keep identity information separate from ballot data in any future voting design.
- Production voting requires independent cryptographic and security review.
- The platform must remain institutionally independent and non-partisan.

## License

See [LICENSE](LICENSE).

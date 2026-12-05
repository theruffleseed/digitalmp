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

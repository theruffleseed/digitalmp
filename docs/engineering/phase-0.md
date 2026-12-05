# Phase 0 — Engineering foundation

## Scope

Establish a secure, maintainable application foundation before implementing civic workflows.

## Initial scaffold

- Next.js 16 and React 19 application shell
- TypeScript strict mode
- Tailwind CSS v4
- PostgreSQL local development service
- Prisma 6 schema baseline and client singleton
- Environment example containing local-only credentials
- Basic repository contribution and data-handling guidance

## Deliberately not included

- Authentication or eligibility verification
- Citizen identity or constituency membership records
- Issue submission, support thresholds, townhalls, or deliberation
- Formal or production voting
- AI provider integration
- External government integrations
- Public deployment

## Remaining Phase 0 gates

- Generate and commit a reproducible dependency lockfile.
- Install dependencies and run lint, typecheck, build, and Prisma validation.
- Add unit/integration/E2E test infrastructure and accessibility checks.
- Add CI workflow with required checks.
- Review dependency/security posture.
- Configure and verify branch protection / rulesets for `main`.
- Confirm staging and private showcase hosting constraints.
- Complete environment, backup, recovery, and operational runbooks.

A merge or successful build does not authorise a showcase deployment.

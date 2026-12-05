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
- Repository hygiene and contribution guidance
- Node.js built-in test runner with project configuration/safeguard smoke tests
- GitHub Actions validation workflow for pull requests and main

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
- Run the CI workflow and fix any lint, typecheck, build, test, or Prisma failures.
- Expand unit/integration/E2E and accessibility test coverage as application behaviour is introduced.
- Configure and verify branch protection / rulesets for `main`.
- Review dependency/security posture.
- Confirm staging and private showcase hosting constraints.
- Complete environment, backup, recovery, and operational runbooks.

A merge or successful build does not authorise a showcase deployment.

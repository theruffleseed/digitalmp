# Contributing

## Branch and pull request policy

1. Create a focused branch from the latest `main`.
2. Keep changes scoped to one coherent task.
3. Open a pull request targeting `main`.
4. Explain the change, design decisions, tests performed, and known risks.
5. Request human review.
6. Merge only after explicit approval and required checks pass.

Direct pushes to `main` are not part of the project workflow.

## Before opening a pull request

Run the checks relevant to the change:

```bash
npm run lint
npm run typecheck
npm run build
```

Add or update tests alongside behaviour changes as the test suite is introduced.

## Security and data handling

- Use synthetic data only.
- Never commit secrets or credentials.
- Do not add real constituency-member records or identity documents.
- Do not introduce production ballot handling.
- Do not send identity, eligibility, or ballot data to external AI providers.
- Flag security-sensitive changes explicitly in the pull request.

## Architecture

Prefer the approved modular-monolith architecture. Keep domain boundaries explicit and avoid premature service extraction. Validate access at the server boundary; never rely on UI visibility as authorisation.

## Deployment

No public launch, live pilot, or production deployment is authorised by a code merge. Showcase deployment requires separate owner approval.

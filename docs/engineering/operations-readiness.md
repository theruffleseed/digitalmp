# Operations readiness — Phase 0 draft

## Status and boundaries

This document is a provider-neutral operational baseline for the private, synthetic-data-only showcase.

- No production or public deployment is authorised by this document.
- The showcase must not collect real citizen data, identity documents, constituency membership records, or real votes.
- Do not connect SPR, government, party, or other external civic systems without separate written authorisation and security review.
- A `noindex` directive is not an access-control mechanism. Any non-public preview must be protected at the hosting/platform layer.
- Hosting provider, region, data residency, access model, budget, and operational owner remain unconfirmed.

## Environment separation

Maintain separate development, preview/staging, and production environments.

| Environment | Permitted data | Access | Status |
|---|---|---|---|
| Local development | Synthetic fixtures only | Developers | Supported by current scaffold |
| Private preview | Synthetic fixtures only | Named, authorised reviewers | Not configured |
| Production | Not in Phase 0 scope | Not authorised | Prohibited pending approval |

Use distinct databases and credentials per environment. Never copy production data into development or preview. Do not commit secrets, tokens, database passwords, or private keys. Supply secrets through the hosting provider's secret manager or a dedicated deployment environment; do not paste them into chat or source control.

## Minimum private-preview controls

Before any private preview is enabled:

- Confirm the hosting provider, deployment region, data-processing terms, and responsible operator.
- Require platform-level authentication or an equivalent access gate (for example, a private VPN or identity-aware proxy).
- Restrict access to named reviewers; remove access promptly when review ends.
- Keep the synthetic-data disclaimer visible in the application.
- Verify that no real citizen registration, identity verification, issue submission, binding poll, or voting flow is enabled.
- Disable public indexing, while recognising that `noindex` does not make a site private.
- Configure HTTPS, secure headers, least-privilege service credentials, and dependency/security alerts.
- Verify that logs do not contain secrets or unnecessary personal information.
- Document how to disable the preview and revoke credentials.

### Local application-side auth status

The application includes a Neon Auth email sign-in route for the private showcase. Public registration and non-email sign-in methods are rejected, and email sign-in is limited to exact addresses in `PREVIEW_AUTH_EMAILS`. An empty list denies all sign-ins. Loopback-only local previews bypass the gate so the synthetic showcase remains easy to inspect; non-loopback requests require the auth URL, a 32+ character cookie secret, and a non-empty reviewer list, otherwise they fail closed. This app-side gate does not replace hosting access controls, HTTPS, or the release checks above.

The application code is prepared, but the reviewer list, deployment secrets, trusted preview origin, hosting region, and platform access policy remain unconfigured. No preview is enabled by this change.

A preview must not be opened until the owner explicitly approves the target environment and access list.

## Database backup and recovery baseline

The current scaffold uses PostgreSQL. No automated backup system is configured yet.

Before storing any persistent data, decide and document:

- Backup owner and schedule.
- Backup destination and geographic location.
- Encryption in transit and at rest, including key ownership and rotation.
- Retention period and deletion process.
- Recovery point objective (RPO) and recovery time objective (RTO).
- Access controls and audit trail for backup retrieval.

Operational procedure to implement and test:

1. Take a consistent PostgreSQL backup using an approved tool (for example, `pg_dump` for logical backups).
2. Encrypt the backup before transferring it to the approved storage destination.
3. Record timestamp, database/schema version, application commit, and backup verification result.
4. Periodically restore into an isolated, access-controlled environment.
5. Verify schema integrity, application compatibility, and expected synthetic records.
6. Record restore duration and any remediation; never restore over a live database without an approved change plan.

Suggested initial policy for owner review (not yet approved): daily backups, 14-day retention, and a monthly restore exercise. Confirm these values against hosting capabilities, cost, and the eventual data classification before adoption.

## Incident response

For suspected credential exposure, unauthorised access, data exposure, or service compromise:

1. Notify the designated project owner and incident lead.
2. Preserve relevant logs and timestamps; avoid destructive investigation.
3. Revoke or rotate affected credentials and tokens.
4. Isolate the affected environment if compromise is ongoing.
5. Determine what systems and data were affected, with particular attention to any accidental real-person data.
6. Obtain legal/security advice where personal data or statutory obligations may be involved.
7. Document the incident, decisions, remediation, and criteria for restoring service.

Named incident roles, escalation contacts, notification obligations, and response-time targets remain to be assigned.

## Release and change control

- Changes enter through pull requests and must pass CI.
- Require human review before merge; do not merge automatically.
- Keep `main` protected with required checks and review rules once repository administration access is available.
- No deployment, public launch, real-user pilot, or external integration without explicit owner approval.
- Production voting requires a separately reviewed cryptographic protocol and independent security review. Individual ballots must never be exposed.
- Preserve a rollback path for application and database changes; database migrations need a reviewed forward/rollback strategy.

## Open decisions

- [ ] Select hosting provider and deployment region.
- [ ] Confirm preview access model and reviewer list.
- [ ] Assign operational, backup, and incident owners.
- [ ] Approve RPO/RTO and backup retention.
- [ ] Select backup storage and key-management approach.
- [ ] Configure branch protection / ruleset on `main`.
- [ ] Implement and test backup/restore automation.
- [ ] Approve any preview deployment separately.

## Current Phase 0 assessment

The repository has a working CI pipeline and dependency lockfile. The local `npm audit` reported zero vulnerabilities, as reported by the project owner. The repository currently has no configured hosting, deployment workflow, backup service, restore automation, or branch protection. This document records requirements and open decisions; it does not claim those controls are operational.

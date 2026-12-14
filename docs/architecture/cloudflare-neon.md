# Cloudflare Workers and Neon

## Decision

Use Neon PostgreSQL from Cloudflare Workers through Prisma 6.19.3 and `@prisma/adapter-neon`. The Prisma Client is generated with `provider = "prisma-client"`, `engineType = "client"`, and `runtime = "workerd"`. The Worker receives `DATABASE_URL` as a secret, and it must use Neon’s pooled endpoint.

This path passed a read-only query in the local vinext Worker preview. The local `.env.local` endpoint was checked without displaying its value and is pooled. No migration or data change was made.

This is a local development direction, not deployment approval. Use synthetic data only. Do not enable a private or public preview until its environment and access list are approved.

## Why this path

- It keeps PostgreSQL and the currently verified Neon adapter.
- Prisma documents Neon Serverless as an edge-compatible Workers driver and documents `@prisma/adapter-neon` for that setup.
- Hyperdrive supports Neon, but uses a separate PostgreSQL wire-protocol path. Prisma’s Cloudflare Hyperdrive guidance uses a TCP driver and its matching adapter. Adopting Hyperdrive would mean changing the driver, Worker binding, and Prisma adapter, then verifying that path separately.
- Local development can continue using Docker PostgreSQL. The Worker uses Neon through its pooled connection string.

## Runtime clients (December 2026)

The schema generates two Prisma clients:

- `src/generated/prisma` — `workerd` runtime client for the Cloudflare Worker path.
- `src/generated/prisma-node` — Node runtime client for local Next.js and seed scripts.

`src/lib/db.ts` selects the correct client at runtime:

- Node: `WebSocketPair` is undefined → nodejs client.
- Cloudflare Worker/vinext: `WebSocketPair` exists → workerd client.

Verified locally:

- `npm run build:vinext` passes.
- `npm run start:vinext` serves `/p195` with real Neon data (37/50, seeded issues).
- The previous failure (`Wasm code generation disallowed by embedder`) is resolved by using the workerd client in the Worker bundle.

Still verify before a preview:

- write actions (report, support, OTP) under the Worker runtime;
- phone encryption/decryption under workerd Web Crypto;
- notification dispatch endpoint under the Worker;
- concurrent Worker requests and connection lifecycle.

Do not deploy to Workers without those checks and the separate approval gates in this document.

## Connections and secrets

- `DATABASE_URL`: Neon pooled connection string used by the Worker and Prisma Client.
- `DATABASE_URL_UNPOOLED`: direct connection string for Prisma CLI operations that require it. It is not a Worker binding.
- CI defines local-only placeholder values for both variables so schema validation does not require a live database.
- Keep connection strings in ignored local environment files or the platform’s secret manager. Never commit or paste them into chat.
- Keep environments and credentials separate. Confirm the Neon project, region, role, and plan with the owner before any private preview.

## Prisma and Worker status

Verified locally:

- Prisma 6.19.3 generated the Rust-free `workerd` client.
- Prisma schema validation and typecheck pass.
- The Next.js and vinext production builds pass.
- The local vinext Worker preview ran `SELECT 1` successfully against Neon.
- The temporary diagnostic route was removed after the check.

Before a private preview, verify repeated and concurrent Worker requests and review the adapter’s connection lifecycle in the Worker runtime. Keep the existing Next.js scripts working. Do not run Neon migrations without a separately reviewed change.

## Cost, backups, and recovery

Check Neon’s current plan limits and compute behavior in the dashboard before choosing a preview plan. A development plan is not a production capacity or recovery plan.

Before persistent application data is introduced, confirm the backup owner, schedule, destination, encryption, retention, recovery point objective, and recovery time objective. Test restoration in an isolated environment.

## Readiness checklist

- [x] Select Neon PostgreSQL and the Neon serverless Prisma adapter.
- [x] Generate a Rust-free Prisma Client for `workerd`.
- [x] Build with Next.js and vinext.
- [x] Verify a read-only Neon query through local Worker preview.
- [x] Verify four concurrent Worker requests, each running three successful read-only Neon queries.
- [ ] Owner confirms Neon project, region, role, and preview plan.
- [x] Implement local Neon Auth sign-in, exact-email allowlist checks, and closed registration.
- [ ] Configure the named reviewer list, cookie secret, and trusted preview origin.
- [ ] Configure hosting-level access controls before opening a remote preview.
- [ ] Agree backup and recovery expectations before persistent app data is introduced.
- [ ] Obtain separate explicit approval before deployment.
- [ ] No production environment, public launch, real-user pilot, or real citizen data is authorised.

## References

- [Prisma ORM v6: Deploy to Cloudflare Workers](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/edge/deploy-to-cloudflare)
- [Prisma ORM v6: Neon](https://www.prisma.io/docs/orm/v6/overview/databases/neon)
- [Cloudflare Hyperdrive: Prisma ORM](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/prisma-orm/)

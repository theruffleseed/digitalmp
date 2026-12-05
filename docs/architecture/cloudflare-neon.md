# Cloudflare + Neon database setup

## Decision

Use Neon PostgreSQL Free for the private, synthetic-data-only development/preview environment, with Cloudflare Workers as the application runtime and Cloudflare Hyperdrive as the database connection pool.

This is an implementation direction, not a production approval. Do not use real citizen data, identity documents, constituency membership records, or real ballots. Do not deploy or enable a public preview until the owner separately approves the access list and target environment.

## Why this combination

- Keep PostgreSQL as the database engine; the project schema already declares `provider = "postgresql"`.
- Neon provides managed PostgreSQL with a Free tier suitable for early development.
- Cloudflare Hyperdrive supports Neon and is available on Cloudflare Free and Paid plans. It pools connections close to Workers and supports existing PostgreSQL drivers/ORMs.
- Do not migrate this project to D1: D1 is SQLite, not PostgreSQL.
- Keep local development on the existing Docker PostgreSQL service. Neon should initially be a separate remote development/preview database, not a replacement for local development.

## Free-tier cautions

The current Neon Free allowance is limited (including 100 compute-unit hours per project per month and 1 GB storage per project). Compute scales to zero after five minutes of inactivity. Treat this as a development allowance, not a production capacity or backup plan. Check the Neon dashboard for current limits before creating the project.

Free-tier limits can interrupt writes or suspend compute when exceeded. No production data should depend on this plan.

## Provision the Neon project

The project owner must complete these steps in the Neon dashboard:

1. Sign in or create a Neon account at https://console.neon.tech/.
2. Create a project named `digitalmp-dev`.
3. Select PostgreSQL and a region close to the intended application users. Prefer AWS Asia Pacific (Singapore) if it is offered in the project creation region selector; otherwise compare the available nearby regions before choosing.
4. Keep the default database initially, or name it `digitalmp`.
5. Create a dedicated database role for Cloudflare/Hyperdrive (for example, `digitalmp_hyperdrive`). Do not use the owner role for the application connection.
6. Save the role password in a password manager. Do not paste it into chat, commit it, or put it in a tracked file.
7. Copy the direct PostgreSQL connection string for that role. For Hyperdrive setup, use the direct/non-pooled connection string from Neon (disable Neon's pooling option when copying the connection details).

The repository owner must retain control of the Neon account, billing settings, database roles, and recovery decisions.

## Connect Cloudflare Hyperdrive

After the Neon project exists and the direct connection string is available:

1. Authenticate Wrangler locally with `npx wrangler login`.
2. Create a Hyperdrive configuration using the connection string locally:

   ```sh
   npx wrangler hyperdrive create digitalmp-dev --connection-string="postgres://USER:PASSWORD@HOST/DB?sslmode=require"
   ```

3. Keep the returned Hyperdrive ID. Do not commit the connection string or password.
4. Add the returned Hyperdrive binding ID to the Cloudflare Workers configuration as a non-secret binding. The connection credential remains managed by Hyperdrive; never put it in source control.
5. Configure separate Hyperdrive/database resources for any later preview and production environments. Do not point multiple environments at one shared database.

Cloudflare's documented Neon integration recommends Hyperdrive and describes creating a dedicated Neon role and using the direct connection string.

## Prisma and runtime compatibility gate

The repository currently uses Prisma 6 with `@prisma/client` and a module-level singleton in `src/lib/db.ts`. Do not assume this is automatically compatible with the Cloudflare Workers runtime.

Before changing the application runtime or Prisma client:

1. Run the Cloudflare/vinext compatibility check against the existing Next.js 16 app.
2. Evaluate the exact Prisma 6 runtime/driver-adapter path with Hyperdrive.
3. Confirm the client lifecycle is safe for Workers request isolation; do not reuse a raw socket or database client across requests unless the selected adapter explicitly supports it.
4. Keep the existing Next.js development scripts working.
5. Run the complete CI suite and add a database connectivity smoke test using synthetic data only.

Cloudflare currently recommends vinext for Next.js on Workers, but vinext is in beta. Run its compatibility check and review compatibility gaps before adopting it. Keep the existing OpenNext path as a fallback if the app or Prisma runtime has incompatibilities.

## Environment variables and secrets

- Local development: continue using the local `DATABASE_URL` from an untracked `.env` file.
- Prisma CLI/schema migrations: use a direct Neon connection string supplied through a local environment variable when intentionally targeting Neon.
- Cloudflare runtime: use the Hyperdrive binding, not a committed `DATABASE_URL` value.
- Store all passwords and tokens in a password manager or the relevant platform secret manager.
- Never commit `.env`, Neon connection strings, Cloudflare API tokens, or private keys.
- Do not paste secrets into ChatGPT.

## Backups and recovery

Neon Free is not a substitute for an approved backup strategy. Before persistent data is introduced, confirm the plan's restore-history limits, export/backup options, retention, and recovery requirements. Keep any backup copies encrypted and access-controlled. Test restoration into an isolated environment. The operational backup policy remains unapproved until the owner confirms RPO, RTO, retention, backup owner, and destination.

## Current status

- [x] Select Neon as the PostgreSQL provider direction.
- [x] Select Cloudflare Hyperdrive as the intended Workers connection layer.
- [ ] Owner creates the Neon account and `digitalmp-dev` project.
- [ ] Owner confirms the chosen Neon region and database role.
- [ ] Create the Cloudflare Hyperdrive configuration locally.
- [ ] Complete Next.js/vinext compatibility evaluation.
- [ ] Verify Prisma 6 runtime compatibility and database connection lifecycle.
- [ ] Configure private preview authentication and access list.
- [ ] Obtain separate explicit approval before any deployment.
- [ ] No production environment, public launch, real-user pilot, or real citizen data is authorised.

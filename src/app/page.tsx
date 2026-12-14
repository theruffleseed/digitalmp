import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/resident/icons";
import { listPublicTenants, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Digital Constituency",
  description:
    "An independent civic participation platform. Report local issues, support neighbours, attend townhalls, and see verified office responses.",
};

export default async function PlatformHome() {
  const records = await listPublicTenants();
  const tenants = records.map((record) => ({
    config: toTenantConfig(record),
    issueCount: record._count.issues,
    responseCount: record._count.responses,
  }));

  return (
    <main className="min-h-dvh bg-background text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-lg font-extrabold tracking-tight">
              Digital Constituency
            </p>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">
              Civic participation platform
            </p>
          </div>
          <nav className="flex items-center gap-2" aria-label="Platform">
            <Link
              href="/adopt"
              className="flex min-h-10 items-center border border-line px-3 text-sm font-bold text-ink hover:bg-accent-soft"
            >
              For offices
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10">
        <section className="max-w-2xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
            P195 Bandar Kuching
          </p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
            Raise a local issue. See what happens.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Report a problem, support your neighbours, join a townhall, and read
            the elected office&apos;s verified answer.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/p195"
              className="flex min-h-12 items-center gap-2 bg-primary px-5 text-base font-bold text-white hover:bg-primary-hover"
            >
              Open P195 Bandar Kuching
              <Icon name="arrowRight" size={20} />
            </Link>
            <Link
              href="/p195/issues"
              className="flex min-h-12 items-center gap-2 border-2 border-primary bg-surface px-5 text-base font-bold text-primary hover:bg-accent-soft"
            >
              See issues near you
              <Icon name="arrowRight" size={20} />
            </Link>
          </div>
          <p className="mt-3 font-mono text-sm font-semibold text-muted">
            N.09 Padungan · N.10 Pending · N.11 Batu Lintang
          </p>
        </section>

        <section className="mt-10" aria-labelledby="spaces-title">
          <h2 id="spaces-title" className="font-heading text-2xl font-extrabold">
            Choose your area
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {tenants.map(({ config, issueCount, responseCount }) => (
              <Link
                key={config.slug}
                href={`/${config.slug}`}
                className="group border border-line bg-surface p-5 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="bg-accent-soft px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wide text-primary">
                    {config.level === "parliament"
                      ? "Parliament"
                      : "DUN"}
                  </span>
                  <Icon
                    name="chevronRight"
                    size={22}
                    className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
                  />
                </div>
                <h3 className="mt-3 font-heading text-xl font-extrabold">
                  {config.name}
                </h3>
                <p className="mt-1 text-sm text-muted">{config.officeName}</p>
                <p className="mt-3 text-sm text-muted">
                  {config.areas.map((area) => area.name).join(" · ")}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs font-semibold text-muted">
                  <span>{issueCount} issues</span>
                  <span>{responseCount} answered</span>
                  <span>{config.languages.join(" · ")}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 flex flex-wrap items-center justify-between gap-3 border border-line bg-surface px-5 py-4">
          <p className="text-sm font-bold">
            Run an office? Use the same platform for your area.
          </p>
          <Link
            href="/adopt"
            className="inline-flex min-h-11 items-center bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
          >
            Adoption kit
          </Link>
        </section>
      </div>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-5 font-mono text-xs text-muted">
          <p>Demo data only</p>
          <p className="flex flex-wrap gap-3">
            <Link
              href="/office/p195"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Office console
            </Link>
            <Link
              href="/steward"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Steward review
            </Link>
          </p>
        </div>
      </footer>
    </main>
  );
}

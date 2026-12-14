import type { Metadata } from "next";
import Link from "next/link";
import AdoptForm from "@/components/platform/adopt-form";
import { Icon } from "@/components/resident/icons";

export const metadata: Metadata = {
  title: "Adopt this platform",
  description:
    "Adoption kit for elected offices: configurable areas, thresholds, languages, townhalls, and verified responses.",
};

export default function AdoptPage() {
  return (
    <main className="min-h-dvh bg-background text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="text-lg font-extrabold">
            Digital Constituency
          </Link>
          <Link
            href="/"
            className="font-mono text-sm font-semibold text-primary underline underline-offset-4"
          >
            Back
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
          Adoption kit
        </p>
        <h1 className="mt-3 font-heading text-4xl font-extrabold leading-tight">
          Run the same platform for your office.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          An office adopts a tenant, configures its area and service standards,
          and uses the same resident experience. Residents do not need to
          support the adopting office to participate.
        </p>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="border border-line bg-surface p-5">
            <h2 className="font-heading text-2xl font-extrabold">What you get</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>Issues, residents, supports, and townhalls per area.</li>
              <li>Configurable thresholds, escalation, and response deadlines.</li>
              <li>English, Bahasa Melayu, and 中文.</li>
              <li>Phone OTP, one-person-one-support, and audit logs.</li>
              <li>An office console for scheduling and verified responses.</li>
              <li>Assisted reports and kiosk mode for walk-in residents.</li>
            </ul>
          </div>
          <div className="border border-line bg-surface p-5">
            <h2 className="font-heading text-2xl font-extrabold">What you commit to</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>No party logos, colours, slogans, or campaign content.</li>
              <li>Equal adoption terms for every elected office.</li>
              <li>A right of reply for other offices and agencies.</li>
              <li>Moderation appeals outside the office being criticised.</li>
              <li>Published funding and service standards.</li>
              <li>An election-period freeze on activations and responses.</li>
            </ul>
          </div>
        </section>

        <section className="mt-8 border-2 border-primary bg-accent-soft p-5">
          <h2 className="font-heading text-2xl font-extrabold">See P195 live</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            P195 Bandar Kuching covers N.09 Padungan, N.10 Pending, and N.11 Batu
            Lintang.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/p195"
              className="flex min-h-11 items-center gap-2 bg-primary px-4 text-sm font-bold text-white hover:bg-primary-hover"
            >
              Open P195
              <Icon name="arrowRight" size={18} />
            </Link>
            <Link
              href="/office/p195"
              className="flex min-h-11 items-center border border-line bg-surface px-4 text-sm font-bold text-ink"
            >
              Office console
            </Link>
          </div>
        </section>

        <section className="mt-8" aria-labelledby="apply-title">
          <h2 id="apply-title" className="font-heading text-2xl font-extrabold">
            Apply to adopt
          </h2>
          <p className="mb-4 mt-1 text-sm leading-relaxed text-muted">
            Applications are reviewed by the platform steward. Accounts are
            provisioned manually after boundary and office verification.
          </p>
          <AdoptForm />
        </section>

        <p className="mt-8 font-mono text-xs leading-relaxed text-muted">
          Synthetic showcase. No real resident data.
        </p>
      </div>
    </main>
  );
}

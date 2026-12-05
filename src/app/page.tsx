export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-16 sm:px-10 sm:py-24">
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
        <p className="text-sm font-semibold tracking-tight">DIGITAL MP</p>
        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
          Private showcase · Synthetic data
        </span>
      </header>

      <section className="flex flex-1 flex-col justify-center py-20">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Independent civic participation
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
          A more continuous way to participate in public life.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)]">
          Digital MP is being developed as a non-partisan space for people to
          raise local issues, deliberate together, make their views heard, and
          follow public commitments.
        </p>
        <div className="mt-10 rounded-xl border border-[var(--border)] bg-neutral-50 p-5 text-sm leading-6 text-neutral-700">
          <strong className="font-semibold text-neutral-900">
            Development preview
          </strong>
          <p className="mt-1">
            This is an early technical scaffold. No real citizen accounts,
            official constituency records, binding decisions, or production
            voting are available.
          </p>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
        Independent · Non-partisan · Built with privacy and accountability in mind
      </footer>
    </main>
  );
}

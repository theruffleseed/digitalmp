import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import {
  stewardResolveAppealFormAction,
  stewardResolveFlagFormAction,
  stewardReviewApplicationFormAction,
  stewardSignInAction,
  stewardSignOutAction,
} from "@/lib/actions/steward";
import { Icon } from "@/components/resident/icons";
import { getStewardActor } from "@/lib/server/steward-auth";
import { isDemoOfficeRuntime } from "@/lib/server/office-auth";

export const metadata: Metadata = {
  title: "Platform steward",
  robots: { index: false, follow: false },
};

function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kuching",
  });
}

export default async function StewardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const actor = await getStewardActor();
  const realAuth = !isDemoOfficeRuntime();

  if (!actor) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#F2F3F4] px-4 py-10">
        <section className="w-full max-w-md rounded-none border border-line bg-surface p-6 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-bold text-primary">
            <Icon name="safety" size={20} />
            Platform steward
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold leading-tight">
            Independent review
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Moderation and right-of-reply disputes are reviewed here, outside
            the office being criticised.
          </p>
          {realAuth ? (
            <Link
              href={`/auth/sign-in?next=${encodeURIComponent("/steward")}`}
              className="mt-5 flex min-h-12 items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white"
            >
              Sign in with steward account
            </Link>
          ) : (
            <form action={stewardSignInAction} className="mt-5">
              <label
                htmlFor="steward-code"
                className="block text-sm font-bold text-ink"
              >
                Steward access code
              </label>
              <input
                id="steward-code"
                name="code"
                type="password"
                required
                className="mt-2 min-h-12 w-full rounded-none border-2 border-line px-4 text-base"
              />
              {error && (
                <p className="mt-2 text-sm font-semibold text-danger">
                  That access code is not correct.
                </p>
              )}
              <button
                type="submit"
                className="mt-4 flex min-h-12 w-full items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white"
              >
                Open steward console
              </button>
            </form>
          )}
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
            Demo code: <span className="font-bold">steward-demo</span>. Production
            uses a steward account that is not tied to any adopting office.
          </p>
        </section>
      </main>
    );
  }

  const [flags, appeals, applications] = await Promise.all([
    prisma.issueFlag.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        tenant: { select: { id: true, name: true } },
        issue: { select: { id: true, title: true } },
        resident: { select: { displayName: true } },
      },
    }),
    prisma.appeal.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        tenant: { select: { id: true, name: true } },
        issue: { select: { id: true, title: true } },
      },
    }),
    prisma.tenantApplication.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <main className="min-h-dvh bg-[#F2F3F4] text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
              <Icon name="safety" size={16} />
              Platform steward
            </p>
            <h1 className="font-heading text-xl font-bold">Independent review</h1>
            <p className="text-xs text-muted">
              Signed in: {actor.email}
            </p>
          </div>
          <form action={stewardSignOutAction}>
            <button
              type="submit"
              className="min-h-10 rounded-none border border-line px-3 text-sm font-semibold"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Pending flags</h2>
          {flags.map((flag) => (
            <article
              key={flag.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-[#92400E]">
                {flag.tenant.name} · {formatDate(flag.createdAt)}
              </p>
              <h3 className="mt-1 text-lg font-bold">{flag.issue.title}</h3>
              <p className="mt-1 text-sm text-muted">Reason: {flag.reason}</p>
              {flag.details && (
                <p className="mt-1 text-sm text-muted">{flag.details}</p>
              )}
              <p className="mt-1 text-xs text-muted">
                From: {flag.resident?.displayName ?? "Anonymous resident"}
              </p>
              <form
                action={stewardResolveFlagFormAction.bind(
                  null,
                  flag.tenant.id,
                  flag.id,
                )}
                className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  name="note"
                  placeholder="Decision note"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <select
                  name="decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                >
                  <option value="UPHELD">Uphold — hide issue</option>
                  <option value="DISMISSED">Dismiss — keep visible</option>
                </select>
                <button
                  type="submit"
                  className="min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
                >
                  Save
                </button>
              </form>
            </article>
          ))}
          {flags.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending flags.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Pending appeals</h2>
          {appeals.map((appeal) => (
            <article
              key={appeal.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-primary">
                {appeal.tenant.name} · {formatDate(appeal.createdAt)}
              </p>
              <h3 className="mt-1 text-lg font-bold">
                {appeal.issue?.title ?? "General appeal"}
              </h3>
              <p className="mt-1 text-sm text-muted">{appeal.reason}</p>
              <form
                action={stewardResolveAppealFormAction.bind(
                  null,
                  appeal.tenant.id,
                  appeal.id,
                )}
                className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  name="note"
                  placeholder="Decision note"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <select
                  name="decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                >
                  <option value="ACCEPTED">Accept — restore issue</option>
                  <option value="REJECTED">Reject</option>
                </select>
                <button
                  type="submit"
                  className="min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
                >
                  Save
                </button>
              </form>
            </article>
          ))}
          {appeals.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending appeals.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Pending office applications</h2>
          {applications.map((application) => (
            <article
              key={application.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-primary">
                {application.level === "PARLIAMENT" ? "Parliament" : "DUN"} ·{" "}
                {formatDate(application.createdAt)}
              </p>
              <h3 className="mt-1 text-lg font-bold">
                {application.officeName}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {application.area} · {application.contactName} ·{" "}
                {application.email}
              </p>
              <p className="text-sm text-muted">{application.phone}</p>
              {application.party && (
                <p className="text-sm text-muted">
                  Party: {application.party}
                </p>
              )}
              {application.message && (
                <p className="mt-1 text-sm text-muted">{application.message}</p>
              )}
              <form
                action={stewardReviewApplicationFormAction.bind(
                  null,
                  application.id,
                )}
                className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  name="note"
                  placeholder="Review note"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <select
                  name="decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                >
                  <option value="APPROVED">Approve</option>
                  <option value="REJECTED">Reject</option>
                </select>
                <button
                  type="submit"
                  className="min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
                >
                  Save
                </button>
              </form>
            </article>
          ))}
          {applications.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending applications.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

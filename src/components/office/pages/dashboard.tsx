import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/resident/icons";
import OfficeHeader from "@/components/office/office-header";
import OfficeSignIn from "@/components/office/office-sign-in";
import {
  getOfficeActor,
  isDemoOfficeRuntime,
} from "@/lib/server/office-auth";
import { getOfficeQueue } from "@/lib/server/office";
import { listOfficeOutbox } from "@/lib/server/notifications";
import {
  electionFreeze,
  listModerationQueue,
} from "@/lib/server/moderation";
import { officeSetElectionFreezeAction } from "@/lib/actions/office";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Office console",
  robots: { index: false, follow: false },
};

const statusLabel: Record<string, string> = {
  COLLECTING: "Collecting support",
  TOWNHALL_SCHEDULED: "Townhall scheduled",
  DELIBERATING: "Discussing",
  RESOLUTION_AGREED: "Solution agreed",
  SENT_TO_NEXT_LEVEL: "Sent to next level",
  ANSWERED: "Answered",
  RESOLVED: "Resolved",
  ESCALATED: "Escalated",
  CLOSED: "Closed",
};

function formatDate(date: Date | null | undefined) {
  if (!date) return "Not set";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kuching",
  });
}

function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kuching" });
}

export default async function OfficePage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { tenant: slug } = await params;
  const { error } = await searchParams;
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) {
    return (
      <OfficeSignIn
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        error={error === "1"}
        realAuth={!isDemoOfficeRuntime()}
      />
    );
  }

  const [queue, outbox, moderation, freeze] = await Promise.all([
    getOfficeQueue(record.id),
    listOfficeOutbox(record.id),
    listModerationQueue(record.id),
    electionFreeze(record.id),
  ]);
  const collecting = queue.filter((issue) => issue.status === "COLLECTING").length;
  const townhalls = queue.filter(
    (issue) => issue.status === "TOWNHALL_SCHEDULED",
  ).length;
  const answered = queue.filter((issue) => issue.status === "ANSWERED").length;
  const overdue = queue.filter((issue) => {
    const response = issue.responses[0];
    return response?.dueAt && response.dueAt < new Date();
  }).length;

  return (
    <div className="min-h-dvh bg-[#F2F3F4] text-ink">
      <OfficeHeader
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        actorEmail={actor.email}
        actorRole={actor.role}
      />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <section className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary">
              Issue queue
            </p>
            <h2 className="font-heading text-2xl font-bold">
              What needs attention
            </h2>
            <p className="mt-1 text-sm text-muted">
              Demo console. All residents and activity are synthetic.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/office/${tenant.slug}/kiosk`}
              className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Kiosk mode
            </Link>
            <Link
              href={`/office/${tenant.slug}/assisted`}
              className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Assisted report
            </Link>
            <Link
              href={`/office/${tenant.slug}/moderation`}
              className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Moderation ({moderation.flags.length})
            </Link>
            <Link
              href={`/office/${tenant.slug}/notifications`}
              className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Outbox ({outbox.length})
            </Link>
            <Link
              href={`/${tenant.slug}`}
              className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4"
            >
              Open resident view
            </Link>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Open issues", value: queue.length - answered },
            { label: "Collecting", value: collecting },
            { label: "Townhalls", value: townhalls },
            { label: "Answered", value: answered },
            { label: "Overdue answers", value: overdue, alert: overdue > 0 },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-none border bg-surface p-4 ${
                stat.alert ? "border-[#FCA5A5]" : "border-line"
              }`}
            >
              <p className="text-xs font-semibold text-muted">{stat.label}</p>
              <p
                className={`mt-1 font-heading text-3xl font-bold ${
                  stat.alert ? "text-danger" : "text-ink"
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        <section
          className={`rounded-none border p-4 ${
            freeze.active
              ? "border-[#FCA5A5] bg-[#FEF2F2]"
              : "border-line bg-surface"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Election-period freeze</h2>
              <p className="text-sm text-muted">
                {freeze.active
                  ? `Active until ${formatDate(freeze.end)}. New townhalls and responses are blocked.`
                  : freeze.start && freeze.end
                    ? `Scheduled ${formatDate(freeze.start)} – ${formatDate(freeze.end)}.`
                    : "No freeze scheduled."}
              </p>
            </div>
          </div>
          <form
            action={officeSetElectionFreezeAction.bind(null, tenant.slug)}
            className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
          >
            <label className="text-xs font-semibold text-muted">
              Start
              <input
                type="date"
                name="freezeStart"
                defaultValue={toDateInputValue(freeze.start)}
                className="mt-1 min-h-10 w-full rounded-none border border-line px-3 text-sm"
              />
            </label>
            <label className="text-xs font-semibold text-muted">
              End
              <input
                type="date"
                name="freezeEnd"
                defaultValue={toDateInputValue(freeze.end)}
                className="mt-1 min-h-10 w-full rounded-none border border-line px-3 text-sm"
              />
            </label>
            <button
              type="submit"
              className="mt-5 min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
            >
              Save freeze
            </button>
          </form>
        </section>

        <section className="space-y-3">
          {queue.map((issue) => {
            const townhall = issue.townhalls[0];
            const response = issue.responses[0];
            return (
              <Link
                key={issue.id}
                href={`/office/${tenant.slug}/issues/${issue.id}`}
                className="block rounded-none border border-line bg-surface p-4 transition-colors hover:border-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-[#e8f3f5] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wide text-primary">
                        {statusLabel[issue.status] ?? issue.status}
                      </span>
                      <span className="text-xs font-semibold text-muted">
                        {issue.area.name}
                      </span>
                      {issue.status === "ANSWERED" && response?.dueAt && (
                        <span
                          className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wide ${
                            response.dueAt < new Date()
                              ? "bg-[#FEE2E2] text-danger"
                              : "bg-[#DCFCE7] text-success"
                          }`}
                        >
                          {response.dueAt < new Date()
                            ? "Overdue"
                            : `Due ${formatDate(response.dueAt)}`}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-lg font-bold leading-snug">
                      {issue.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
                      {issue.description}
                    </p>
                  </div>
                  <div className="grid shrink-0 grid-cols-2 gap-x-4 gap-y-1 text-right text-xs text-muted">
                    <span className="font-semibold text-ink">
                      {issue.supporterCount}/{issue.threshold}
                    </span>
                    <span>supporters</span>
                    <span className="font-semibold text-ink">
                      {townhall ? formatDate(townhall.date) : "No townhall"}
                    </span>
                    <span>townhall</span>
                    <span className="font-semibold text-ink">
                      {response ? formatDate(response.publishedAt) : "No answer"}
                    </span>
                    <span>response</span>
                  </div>
                </div>
              </Link>
            );
          })}
          {queue.length === 0 && (
            <div className="rounded-none border border-dashed border-line bg-surface p-8 text-center">
              <Icon name="file" size={32} className="mx-auto text-muted" />
              <p className="mt-2 font-semibold">No issues in the queue.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

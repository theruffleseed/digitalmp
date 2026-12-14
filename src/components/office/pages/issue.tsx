import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import OfficeHeader from "@/components/office/office-header";
import { Icon } from "@/components/resident/icons";
import {
  officePublishResponseAction,
  officePublishRightOfReplyAction,
  officeRecordResolutionAction,
  officeScheduleTownhallAction,
} from "@/lib/actions/office";
import { getOfficeActor } from "@/lib/server/office-auth";
import { getOfficeIssue } from "@/lib/server/office";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Office issue",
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

const responseLabel: Record<string, string> = {
  RECEIVED: "Received",
  CHECKING: "Checking",
  ACTION_BEING_TAKEN: "Action being taken",
  DONE: "Done",
  CANNOT_BE_DONE: "Cannot be done",
};

function formatDate(date: Date | null | undefined) {
  if (!date) return "Not set";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kuching",
  });
}

function toDateInputValue(date: Date) {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kuching" });
}

export default async function OfficeIssuePage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string; id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { tenant: slug, id } = await params;
  const { saved, error } = await searchParams;
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) {
    redirect(`/office/${slug}`);
  }

  const issue = await getOfficeIssue(record.id, id);
  if (!issue) notFound();

  const townhall = issue.townhalls[0];
  const response = issue.responses[0];
  const resolution = issue.resolutions[0];

  return (
    <div className="min-h-dvh bg-[#F2F3F4] text-ink">
      <OfficeHeader
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        actorEmail={actor.email}
        actorRole={actor.role}
      />
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <Link
          href={`/office/${tenant.slug}`}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary"
        >
          <Icon name="arrowLeft" size={18} />
          Back to queue
        </Link>

        {saved && (
          <p
            role="status"
            className="rounded-none border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-semibold text-success"
          >
            Saved. The resident view has been updated.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-none border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-danger"
          >
            Could not save: {error}
          </p>
        )}

        <section className="rounded-none border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#e8f3f5] px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide text-primary">
              {statusLabel[issue.status] ?? issue.status}
            </span>
            <span className="text-xs font-semibold text-muted">
              {issue.area.name}
            </span>
            <span className="text-xs text-muted">
              {issue.supporterCount}/{issue.threshold} supporters
            </span>
          </div>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight">
            {issue.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {issue.description}
          </p>
          <dl className="mt-4 grid gap-2 border-t border-line pt-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted">Reported</dt>
              <dd className="font-semibold">{formatDate(issue.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Reporter</dt>
              <dd className="font-semibold">
                {issue.reportedBy ? "Verified resident" : "Not linked"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Townhall</dt>
              <dd className="font-semibold">
                {townhall ? formatDate(townhall.date) : "Not scheduled"}
              </dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-none border border-line bg-surface p-5">
            <h3 className="font-heading text-xl font-bold">Schedule townhall</h3>
            <p className="mt-1 text-sm text-muted">
              Publish a date, venue, and agenda. Residents will see it on the
              issue page.
            </p>
            <form
              action={officeScheduleTownhallAction.bind(
                null,
                slug,
                issue.id,
              )}
              className="mt-4 space-y-3"
            >
              <label className="block text-sm font-semibold">
                Date
                <input
                  type="date"
                  name="date"
                  required
                  defaultValue={
                    townhall?.date ? toDateInputValue(townhall.date) : ""
                  }
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Time
                <input
                  name="timeLabel"
                  defaultValue={townhall?.timeLabel ?? "9:00 am – 11:00 am"}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Venue
                <input
                  name="venue"
                  required
                  defaultValue={townhall?.venue ?? ""}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Address
                <input
                  name="address"
                  defaultValue={townhall?.address ?? ""}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Agenda
                <textarea
                  name="agenda"
                  rows={3}
                  defaultValue={
                    townhall?.agenda ??
                    "1. Residents describe the issue. 2. Compare options. 3. Agree on a solution."
                  }
                  className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
                />
              </label>
              <button
                type="submit"
                className="flex min-h-11 w-full items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white"
              >
                Save townhall
              </button>
            </form>
          </section>

          <section className="rounded-none border border-line bg-surface p-5">
            <h3 className="font-heading text-xl font-bold">
              Publish verified response
            </h3>
            <p className="mt-1 text-sm text-muted">
              This becomes the public answer on the resident issue page.
            </p>
            {response && (
              <div className="mt-3 rounded-none border border-line bg-[#F2F3F4] p-3 text-sm">
                <p className="font-semibold">
                  Latest: {responseLabel[response.status] ?? response.status}
                </p>
                <p className="mt-1 text-muted">{response.summary}</p>
                <p className="mt-1 text-xs text-muted">
                  Published {formatDate(response.publishedAt)}
                </p>
              </div>
            )}
            <form
              action={officePublishResponseAction.bind(null, slug, issue.id)}
              className="mt-4 space-y-3"
            >
              <label className="block text-sm font-semibold">
                Status
                <select
                  name="status"
                  defaultValue={response?.status ?? "ACTION_BEING_TAKEN"}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                >
                  {Object.entries(responseLabel).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Plain-language summary
                <textarea
                  name="summary"
                  rows={4}
                  required
                  defaultValue={response?.summary ?? ""}
                  className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Responsible agency
                <input
                  name="agency"
                  defaultValue={response?.agency ?? ""}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Next check
                <input
                  name="nextCheck"
                  defaultValue={response?.nextCheck ?? ""}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <button
                type="submit"
                className="flex min-h-11 w-full items-center justify-center rounded-none bg-success px-4 text-sm font-bold text-white"
              >
                Publish response
              </button>
            </form>
          </section>
        </div>

        <section className="rounded-none border border-line bg-surface p-5">
          <h3 className="font-heading text-xl font-bold">
            Record agreed solution
          </h3>
          <p className="mt-1 text-sm text-muted">
            This is shown to residents as “what was agreed”.
          </p>
          <form
            action={officeRecordResolutionAction.bind(null, slug, issue.id)}
            className="mt-4 grid gap-3 lg:grid-cols-2"
          >
            <label className="block text-sm font-semibold lg:col-span-2">
              Agreed solution
              <textarea
                name="resolutionSummary"
                rows={3}
                required
                defaultValue={resolution?.summary ?? ""}
                className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-semibold">
              Owner
              <input
                name="resolutionOwner"
                defaultValue={resolution?.owner ?? ""}
                className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
              />
            </label>
            <label className="block text-sm font-semibold">
              Next check
              <input
                type="date"
                name="resolutionNextCheck"
                defaultValue={
                  resolution?.nextCheckAt
                    ? toDateInputValue(resolution.nextCheckAt)
                    : ""
                }
                className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
              />
            </label>
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="flex min-h-11 w-full items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white"
              >
                Save agreed solution
              </button>
            </div>
          </form>
        </section>

        {response && (
          <section className="rounded-none border border-line bg-surface p-5">
            <h3 className="font-heading text-xl font-bold">
              Right of reply
            </h3>
            <p className="mt-1 text-sm text-muted">
              Record a verified reply from another office or agency named in
              this issue.
            </p>
            {response.replies.length > 0 && (
              <div className="mt-3 space-y-2">
                {response.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className="rounded-none border border-line bg-[#F2F3F4] p-3 text-sm"
                  >
                    <p className="font-semibold">{reply.officeName}</p>
                    <p className="mt-1 text-muted">{reply.text}</p>
                  </div>
                ))}
              </div>
            )}
            <form
              action={officePublishRightOfReplyAction.bind(
                null,
                slug,
                issue.id,
              )}
              className="mt-4 space-y-3"
            >
              <label className="block text-sm font-semibold">
                Office or agency
                <input
                  name="officeName"
                  defaultValue={response.agency ?? ""}
                  className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
                />
              </label>
              <label className="block text-sm font-semibold">
                Reply
                <textarea
                  name="replyText"
                  rows={3}
                  className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
                />
              </label>
              <button
                type="submit"
                className="flex min-h-11 w-full items-center justify-center rounded-none border border-primary px-4 text-sm font-bold text-primary"
              >
                Publish right of reply
              </button>
            </form>
          </section>
        )}

        {townhall && (
          <section className="rounded-none border border-line bg-surface p-5">
            <h3 className="font-heading text-xl font-bold">Townhall details</h3>
            <p className="mt-1 text-sm text-muted">
              {formatDate(townhall.date)} · {townhall.timeLabel} ·{" "}
              {townhall.venue}
            </p>
            <p className="mt-1 text-sm text-muted">{townhall.address}</p>
          </section>
        )}

        {resolution && (
          <section className="rounded-none border border-[#BBF7D0] bg-[#F0FDF4] p-5">
            <h3 className="font-heading text-xl font-bold">Agreed solution</h3>
            <p className="mt-1 text-sm leading-relaxed">{resolution.summary}</p>
            <p className="mt-1 text-xs text-muted">
              Owner: {resolution.owner ?? "Not set"} · Agreed{" "}
              {formatDate(resolution.agreedAt)}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

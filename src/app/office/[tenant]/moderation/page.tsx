import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import OfficeHeader from "@/components/office/office-header";
import { Icon } from "@/components/resident/icons";
import {
  officeModerateCommentFormAction,
  officeModerateIssueFormAction,
} from "@/lib/actions/office";
import { listModerationQueue } from "@/lib/server/moderation";
import { getOfficeActor } from "@/lib/server/office-auth";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Moderation",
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

export default async function OfficeModerationPage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { tenant: slug } = await params;
  const { saved } = await searchParams;
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) redirect(`/office/${slug}`);

  const queue = await listModerationQueue(record.id);

  return (
    <div className="min-h-dvh bg-[#F2F3F4] text-ink">
      <OfficeHeader
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        actorEmail={actor.email}
        actorRole={actor.role}
      />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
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
            Moderation decision saved.
          </p>
        )}

        <section>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">
            Trust and safety
          </p>
          <h1 className="font-heading text-2xl font-bold">Moderation queue</h1>
          <p className="mt-1 text-sm text-muted">
            Flags are reviewed by the office. Appeals are reviewed by the
            platform steward.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Flagged issues</h2>
          {queue.flags.map((flag) => (
            <article
              key={flag.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#92400E]">
                    Flagged {formatDate(flag.createdAt)}
                  </p>
                  <h3 className="mt-1 text-lg font-bold">{flag.issue.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    Reason: {flag.reason}
                  </p>
                  {flag.details && (
                    <p className="mt-1 text-sm text-muted">{flag.details}</p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    From:{" "}
                    {flag.resident?.displayName ?? "Anonymous resident"}
                  </p>
                </div>
                <Link
                  href={`/office/${tenant.slug}/issues/${flag.issue.id}`}
                  className="text-sm font-semibold text-primary underline underline-offset-2"
                >
                  Open issue
                </Link>
              </div>
              <form
                action={officeModerateIssueFormAction.bind(
                  null,
                  tenant.slug,
                  flag.issue.id,
                )}
                className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  name="note"
                  placeholder="Reason for decision (visible in audit log)"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <select
                  name="decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                >
                  <option value="HIDE">Hide issue</option>
                  <option value="RESTORE">Keep visible</option>
                </select>
                <button
                  type="submit"
                  className="min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
                >
                  Save decision
                </button>
              </form>
            </article>
          ))}
          {queue.flags.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending flags.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Flagged comments</h2>
          {queue.commentFlags.map((flag) => (
            <article
              key={flag.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-[#92400E]">
                Flagged {formatDate(flag.createdAt)} ·{" "}
                {flag.comment.issue.title}
              </p>
              <blockquote className="mt-2 border-l-4 border-line pl-3 text-sm text-muted">
                {flag.comment.body}
              </blockquote>
              <p className="mt-2 text-sm">Reason: {flag.reason}</p>
              <p className="text-xs text-muted">
                From: {flag.resident?.displayName ?? "Anonymous resident"}
              </p>
              <form
                action={officeModerateCommentFormAction.bind(
                  null,
                  tenant.slug,
                  flag.comment.id,
                )}
                className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]"
              >
                <input
                  name="note"
                  placeholder="Reason for decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <select
                  name="decision"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                >
                  <option value="HIDE">Hide comment</option>
                  <option value="RESTORE">Keep visible</option>
                </select>
                <button
                  type="submit"
                  className="min-h-10 rounded-none bg-primary px-3 text-sm font-bold text-white"
                >
                  Save decision
                </button>
              </form>
            </article>
          ))}
          {queue.commentFlags.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending comment flags.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Hidden comments</h2>
          {queue.hiddenComments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-primary">
                {comment.issue.title}
              </p>
              <p className="mt-1 text-sm text-muted">{comment.body}</p>
              <form
                action={officeModerateCommentFormAction.bind(
                  null,
                  tenant.slug,
                  comment.id,
                )}
                className="mt-2 flex gap-2"
              >
                <input type="hidden" name="decision" value="RESTORE" />
                <input
                  name="note"
                  placeholder="Restore reason"
                  className="min-h-10 rounded-none border border-line px-3 text-sm"
                />
                <button
                  type="submit"
                  className="min-h-10 rounded-none border border-line px-3 text-sm font-bold"
                >
                  Restore
                </button>
              </form>
            </article>
          ))}
          {queue.hiddenComments.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No hidden comments.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Issues under review or hidden</h2>
          {queue.issues.map((issue) => (
            <article
              key={issue.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
                    {issue.moderationStatus}
                  </span>
                  <h3 className="mt-2 text-lg font-bold">{issue.title}</h3>
                  {issue.moderationNote && (
                    <p className="mt-1 text-sm text-muted">
                      Note: {issue.moderationNote}
                    </p>
                  )}
                </div>
                <form
                  action={officeModerateIssueFormAction.bind(
                    null,
                    tenant.slug,
                    issue.id,
                  )}
                  className="flex gap-2"
                >
                  <input type="hidden" name="decision" value="RESTORE" />
                  <input
                    name="note"
                    placeholder="Restore reason"
                    className="min-h-10 rounded-none border border-line px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="min-h-10 rounded-none border border-line px-3 text-sm font-bold"
                  >
                    Restore
                  </button>
                </form>
              </div>
            </article>
          ))}
          {queue.issues.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No hidden or under-review issues.
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Appeals waiting for steward</h2>
          {queue.appeals.map((appeal) => (
            <article
              key={appeal.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <p className="text-xs font-bold text-primary">
                Appeal · {formatDate(appeal.createdAt)}
              </p>
              <h3 className="mt-1 text-lg font-bold">
                {appeal.issue?.title ?? "General appeal"}
              </h3>
              <p className="mt-1 text-sm text-muted">{appeal.reason}</p>
              <p className="mt-2 text-xs text-muted">
                Reviewed by the platform steward, not the office being
                criticised.
              </p>
            </article>
          ))}
          {queue.appeals.length === 0 && (
            <p className="rounded-none border border-dashed border-line bg-surface p-4 text-sm text-muted">
              No pending appeals.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

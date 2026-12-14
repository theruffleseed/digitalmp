import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import OfficeHeader from "@/components/office/office-header";
import { Icon } from "@/components/resident/icons";
import {
  officeMarkNotificationSentAction,
  officeSendAllNotificationsAction,
  officeSendNotificationAction,
} from "@/lib/actions/office";
import { listOfficeOutbox } from "@/lib/server/notifications";
import { notificationLabel } from "@/lib/notifications/templates";
import { notificationProviderName } from "@/lib/server/notification-provider";
import { getOfficeActor } from "@/lib/server/office-auth";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Notification outbox",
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

export default async function OfficeNotificationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{
    sent?: string;
    failed?: string;
    error?: string;
  }>;
}) {
  const { tenant: slug } = await params;
  const { sent, failed, error } = await searchParams;
  const failedCount = Number(failed ?? 0);
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) {
    redirect(`/office/${slug}`);
  }

  const outbox = await listOfficeOutbox(record.id);

  return (
    <div className="min-h-dvh bg-[#F2F3F4] text-ink">
      <OfficeHeader
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        actorEmail={actor.email}
        actorRole={actor.role}
      />
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-6">
        <Link
          href={`/office/${tenant.slug}`}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary"
        >
          <Icon name="arrowLeft" size={18} />
          Back to queue
        </Link>

        <section>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">
            Delivery outbox
          </p>
          <h2 className="font-heading text-2xl font-bold">
            Notifications waiting to send
          </h2>
          <p className="mt-1 text-sm text-muted">
            Provider:{" "}
            <span className="font-semibold text-ink">
              {notificationProviderName() === "twilio"
                ? "Twilio SMS/WhatsApp"
                : "Dev delivery (no external message)"}
            </span>
          </p>
        </section>

        {(sent || failed || error) && (
          <p
            role="status"
            className={`rounded-none border px-4 py-3 text-sm font-semibold ${
              error
                ? "border-[#FCA5A5] bg-[#FEF2F2] text-danger"
                : "border-[#BBF7D0] bg-[#F0FDF4] text-success"
            }`}
          >
            {error
              ? `Send failed: ${error}`
              : `Sent ${sent ?? 0}${failedCount > 0 ? `, failed ${failedCount}` : ""} notification(s).`}
          </p>
        )}

        {outbox.length > 0 && (
          <form action={officeSendAllNotificationsAction.bind(null, tenant.slug)}>
            <button
              type="submit"
              className="flex min-h-11 items-center rounded-none bg-primary px-4 text-sm font-bold text-white"
            >
              Send all pending
            </button>
          </form>
        )}

        <section className="space-y-3">
          {outbox.map((notification) => (
            <article
              key={notification.id}
              className="rounded-none border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#e8f3f5] px-2.5 py-1 text-[11px] font-bold text-primary">
                      {notificationLabel(notification.template)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        notification.status === "FAILED"
                          ? "bg-[#FEE2E2] text-danger"
                          : "bg-[#FEF3C7] text-[#92400E]"
                      }`}
                    >
                      {notification.status}
                    </span>
                    <span className="text-xs text-muted">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">
                    {notification.issue?.title ?? "General update"}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    To:{" "}
                    {notification.resident.displayName ?? "Verified resident"} ·{" "}
                    {notification.channel === "WHATSAPP" ? "WhatsApp" : "SMS"}
                  </p>
                  {notification.failureReason && (
                    <p className="mt-1 text-xs font-semibold text-danger">
                      Last error: {notification.failureReason}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <form
                    action={officeSendNotificationAction.bind(
                      null,
                      tenant.slug,
                      notification.id,
                    )}
                  >
                    <button
                      type="submit"
                      className="flex min-h-10 items-center rounded-none bg-primary px-3 text-sm font-bold text-white"
                    >
                      Send now
                    </button>
                  </form>
                  <form
                    action={officeMarkNotificationSentAction.bind(
                      null,
                      tenant.slug,
                      notification.id,
                    )}
                  >
                    <button
                      type="submit"
                      className="flex min-h-10 items-center rounded-none border border-line px-3 text-sm font-semibold text-muted"
                    >
                      Mark sent (manual)
                    </button>
                  </form>
                </div>
              </div>
            </article>
          ))}
          {outbox.length === 0 && (
            <div className="rounded-none border border-dashed border-line bg-surface p-8 text-center">
              <Icon name="check" size={32} className="mx-auto text-success" />
              <p className="mt-2 font-semibold">Outbox is clear.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

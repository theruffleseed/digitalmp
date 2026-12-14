"use client";

import Link from "next/link";
import { useState } from "react";
import { markNotificationReadAction } from "@/lib/actions/resident";
import type { ResidentNotification } from "@/lib/server/notifications";
import { notificationBody } from "@/lib/notifications/templates";
import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "./i18n";
import { Icon } from "./icons";

const dateLocale = { en: "en-GB", ms: "ms-MY", zh: "zh-CN" } as const;

export default function NotificationsList({
  tenant,
  initial,
}: {
  tenant: TenantConfig;
  initial: ResidentNotification[];
}) {
  const { locale, t } = useI18n();
  const [notifications, setNotifications] = useState(initial);
  const [pendingId, setPendingId] = useState("");
  const [showAll, setShowAll] = useState(false);
  const unread = notifications.filter((item) => !item.readAt).length;
  const visible = showAll ? notifications : notifications.slice(0, 5);

  async function markRead(id: string) {
    setPendingId(id);
    const result = await markNotificationReadAction({
      tenantSlug: tenant.slug,
      notificationId: id,
    });
    setPendingId("");
    if (!result.ok) return;
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, readAt: new Date().toISOString() } : item,
      ),
    );
  }

  return (
    <section className="mt-6" aria-labelledby="updates-title">
      <div className="flex items-end justify-between gap-3">
        <h2 id="updates-title" className="text-xl font-bold text-ink">
          {t("notif.title")}
        </h2>
        {unread > 0 && (
          <span className="bg-[#E7F1F5] px-3 py-1 text-base font-bold text-primary">
            {unread} {t("notif.new")}
          </span>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="mt-2 text-base text-muted">{t("notif.empty")}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {visible.map((notification) => {
            const body = notificationBody(
              notification.template,
              locale,
              notification.issueTitle,
            );
            const isUnread = !notification.readAt;
            return (
              <article
                key={notification.id}
                className={`rounded-none border p-4 ${
                  isUnread
                    ? "border-primary/40 bg-[#E7F1F5]"
                    : "border-line bg-surface"
                }`}
              >
                <div className="flex items-start gap-2">
                  {isUnread && (
                    <span
                      aria-hidden="true"
                      className="mt-2 size-2.5 shrink-0 rounded-full bg-primary"
                    />
                  )}
                  <p className="text-base leading-snug text-ink">{body}</p>
                </div>
                <p className="mt-2 text-[0.9rem] text-muted">
                  {new Date(notification.createdAt).toLocaleDateString(
                    dateLocale[locale],
                    { day: "numeric", month: "short", year: "numeric" },
                  )}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {notification.issueId && (
                    <Link
                      href={`/${tenant.slug}/issues/${notification.issueId}`}
                      className="flex min-h-10 items-center gap-1 text-base font-semibold text-primary underline underline-offset-2"
                    >
                      {t("common.view")}
                      <Icon name="chevronRight" size={18} />
                    </Link>
                  )}
                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => markRead(notification.id)}
                      disabled={pendingId === notification.id}
                      className="min-h-10 rounded-none border border-line px-3 text-base font-semibold text-ink disabled:opacity-50"
                    >
                      {pendingId === notification.id
                        ? t("common.loading")
                        : t("notif.markRead")}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {notifications.length > 5 && (
        <button
          type="button"
          onClick={() => setShowAll((current) => !current)}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-none border border-line px-4 text-base font-semibold text-primary"
        >
          {showAll ? t("notif.showLess") : t("notif.showAll")}
        </button>
      )}
    </section>
  );
}

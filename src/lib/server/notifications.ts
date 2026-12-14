import { prisma } from "@/lib/db";
import { notificationBody } from "@/lib/notifications/templates";
import { decryptPhone } from "@/lib/server/phone-crypto";
import { sendNotificationMessage } from "@/lib/server/notification-provider";
import { isLocale, type Locale } from "@/lib/tenants/types";

export type ResidentNotification = {
  id: string;
  template: string;
  issueId: string | null;
  issueTitle: string;
  createdAt: string;
  readAt: string | null;
};

export async function listResidentNotifications(
  tenantId: string,
  residentId: string,
): Promise<ResidentNotification[]> {
  const notifications = await prisma.notification.findMany({
    where: { tenantId, residentId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { issue: { select: { id: true, title: true } } },
  });

  return notifications.map((notification) => ({
    id: notification.id,
    template: notification.template,
    issueId: notification.issue?.id ?? null,
    issueTitle: notification.issue?.title ?? "",
    createdAt: notification.createdAt.toISOString(),
    readAt: notification.readAt ? notification.readAt.toISOString() : null,
  }));
}

export async function countUnreadNotifications(
  tenantId: string,
  residentId: string,
) {
  return prisma.notification.count({
    where: { tenantId, residentId, readAt: null },
  });
}

export async function markNotificationRead(
  tenantId: string,
  residentId: string,
  notificationId: string,
) {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, tenantId, residentId, readAt: null },
    data: { readAt: new Date() },
  });
  return result.count > 0;
}

export async function listOfficeOutbox(tenantId: string) {
  return prisma.notification.findMany({
    where: { tenantId, status: { in: ["PENDING", "FAILED"] } },
    orderBy: { createdAt: "asc" },
    take: 50,
    include: {
      resident: { select: { id: true, displayName: true, locale: true } },
      issue: { select: { id: true, title: true } },
    },
  });
}

export async function markNotificationSent(
  tenantId: string,
  notificationId: string,
) {
  const result = await prisma.notification.updateMany({
    where: { id: notificationId, tenantId, status: "PENDING" },
    data: { status: "SENT", sentAt: new Date() },
  });
  return result.count > 0;
}

export async function sendOneNotification(
  tenantId: string,
  notificationId: string,
) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, tenantId, status: "PENDING" },
    include: {
      resident: { select: { phoneEncrypted: true, locale: true } },
      issue: { select: { title: true } },
    },
  });
  if (!notification) {
    return { ok: false as const, error: "NOT_FOUND" };
  }

  const phone = await decryptPhone(notification.resident.phoneEncrypted);
  if (!phone) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        status: "FAILED",
        failureReason: "NO_ENCRYPTED_PHONE",
      },
    });
    return { ok: false as const, error: "NO_ENCRYPTED_PHONE" };
  }

  const locale: Locale = isLocale(notification.resident.locale)
    ? notification.resident.locale
    : "en";
  const body = notificationBody(
    notification.template,
    locale,
    notification.issue?.title ?? "",
  );

  const result = await sendNotificationMessage({
    channel: notification.channel,
    phone,
    body,
  });

  if (!result.ok) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: "FAILED", failureReason: result.error },
    });
    return { ok: false as const, error: result.error };
  }

  await prisma.notification.update({
    where: { id: notification.id },
    data: {
      status: "SENT",
      sentAt: new Date(),
      failureReason: null,
    },
  });

  return {
    ok: true as const,
    provider: result.provider,
    channel: result.channel,
  };
}

export async function processNotifications(options?: {
  tenantId?: string;
  limit?: number;
}) {
  const pending = await prisma.notification.findMany({
    where: {
      status: "PENDING",
      ...(options?.tenantId ? { tenantId: options.tenantId } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: options?.limit ?? 25,
    select: { id: true, tenantId: true },
  });

  let sent = 0;
  let failed = 0;
  for (const item of pending) {
    const result = await sendOneNotification(item.tenantId, item.id);
    if (result.ok) sent += 1;
    else failed += 1;
  }
  return { processed: pending.length, sent, failed };
}

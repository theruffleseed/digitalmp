"use client";

import type { ResidentNotification } from "@/lib/server/notifications";
import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "./i18n";
import MyReports from "./my-reports";
import NotificationsList from "./notifications-list";

export default function MyScreen({
  tenant,
  notifications,
}: {
  tenant: TenantConfig;
  notifications: ResidentNotification[];
}) {
  const { t } = useI18n();
  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">
        {t("my.title")}
      </h1>
      <NotificationsList tenant={tenant} initial={notifications} />
      <MyReports tenant={tenant} />
    </div>
  );
}

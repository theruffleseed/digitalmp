import { notFound } from "next/navigation";
import MyScreen from "@/components/resident/my-screen";
import { getSessionResident } from "@/lib/server/auth";
import { listResidentNotifications } from "@/lib/server/notifications";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export default async function MyPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const record = await getTenantRecord(slug);
  if (!record) notFound();

  const tenant = toTenantConfig(record);
  const resident = await getSessionResident();
  const notifications = resident
    ? await listResidentNotifications(record.id, resident.id)
    : [];

  return <MyScreen tenant={tenant} notifications={notifications} />;
}

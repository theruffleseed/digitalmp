import { notFound } from "next/navigation";
import IssuesScreen from "@/components/resident/issues-list";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function IssuesPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <IssuesScreen tenant={tenant} />;
}

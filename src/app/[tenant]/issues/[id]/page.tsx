import { notFound } from "next/navigation";
import IssueDetail from "@/components/resident/issue-detail";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function IssuePage({
  params,
}: {
  params: Promise<{ tenant: string; id: string }>;
}) {
  const { tenant: slug, id } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <IssueDetail tenant={tenant} issueId={id} />;
}

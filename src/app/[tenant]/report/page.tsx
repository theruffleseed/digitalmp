import { notFound } from "next/navigation";
import ReportWizard from "@/components/resident/report-wizard";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <ReportWizard tenant={tenant} />;
}

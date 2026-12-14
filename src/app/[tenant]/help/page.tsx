import { notFound } from "next/navigation";
import HelpScreen from "@/components/resident/help";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function HelpPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <HelpScreen tenant={tenant} />;
}

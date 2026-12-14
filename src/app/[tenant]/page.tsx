import { notFound } from "next/navigation";
import HomeScreen from "@/components/resident/home";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function TenantHomePage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <HomeScreen tenant={tenant} />;
}

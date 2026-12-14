import { notFound } from "next/navigation";
import AboutScreen from "@/components/resident/about";
import { getTenantConfig } from "@/lib/server/tenant";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const tenant = await getTenantConfig(slug);
  if (!tenant) notFound();
  return <AboutScreen tenant={tenant} />;
}

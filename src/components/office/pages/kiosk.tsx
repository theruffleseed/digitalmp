import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import KioskReport from "@/components/office/kiosk-report";
import { I18nProvider } from "@/components/resident/i18n";
import { getOfficeActor } from "@/lib/server/office-auth";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Kiosk mode",
  robots: { index: false, follow: false },
};

export default async function KioskPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: slug } = await params;
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) redirect(`/office/${slug}`);

  return (
    <I18nProvider tenantSlug={tenant.slug} defaultLocale={tenant.defaultLocale}>
      <KioskReport tenant={tenant} />
    </I18nProvider>
  );
}

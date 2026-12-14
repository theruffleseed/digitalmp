import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import TenantShell from "@/components/resident/shell";
import { getSessionResident } from "@/lib/server/auth";
import {
  getSupportedIssueIds,
  listIssues,
} from "@/lib/server/issues";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

type Params = { tenant: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { tenant: slug } = await params;
  const record = await getTenantRecord(slug);
  if (!record) return { title: "Not found" };
  const tenant = toTenantConfig(record);
  return {
    title: `${tenant.name} | Digital Constituency`,
    description: `Report a local issue, support your neighbours, and see verified responses from the ${tenant.officeName}.`,
  };
}

export default async function TenantLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<Params>;
}) {
  const { tenant: slug } = await params;
  const record = await getTenantRecord(slug);
  if (!record) notFound();

  const tenant = toTenantConfig(record);
  const resident = await getSessionResident();
  const [issues, supported] = await Promise.all([
    listIssues(record.id, resident?.id),
    resident ? getSupportedIssueIds(record.id, resident.id) : Promise.resolve([]),
  ]);

  return (
    <TenantShell
      tenant={tenant}
      initialIssues={issues}
      initialSupported={supported}
      signedIn={Boolean(resident)}
    >
      {children}
    </TenantShell>
  );
}

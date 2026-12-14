import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutScreen from "@/components/resident/about";
import HelpScreen from "@/components/resident/help";
import HomeScreen from "@/components/resident/home";
import IssueDetail from "@/components/resident/issue-detail";
import IssuesScreen from "@/components/resident/issues-list";
import MyScreen from "@/components/resident/my-screen";
import ReportWizard from "@/components/resident/report-wizard";
import { getSessionResident } from "@/lib/server/auth";
import { listResidentNotifications } from "@/lib/server/notifications";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "P195 Bandar Kuching",
};

export default async function TenantScreen({
  params,
}: {
  params: Promise<{ tenant: string; screen?: string[] }>;
}) {
  const { tenant: slug, screen = [] } = await params;
  const record = await getTenantRecord(slug);
  if (!record) notFound();

  const tenant = toTenantConfig(record);
  const [first, second, ...rest] = screen;

  if (!first) return <HomeScreen tenant={tenant} />;
  if (first === "about" && !second) return <AboutScreen tenant={tenant} />;
  if (first === "help" && !second) return <HelpScreen tenant={tenant} />;
  if (first === "report" && !second) return <ReportWizard tenant={tenant} />;
  if (first === "issues" && !second) return <IssuesScreen tenant={tenant} />;
  if (first === "issues" && second && rest.length === 0) {
    return <IssueDetail tenant={tenant} issueId={second} />;
  }
  if (first === "my" && !second) {
    const resident = await getSessionResident();
    const notifications = resident
      ? await listResidentNotifications(record.id, resident.id)
      : [];
    return <MyScreen tenant={tenant} notifications={notifications} />;
  }

  notFound();
}

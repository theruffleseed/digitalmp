import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AssistedPage from "@/components/office/pages/assisted";
import DashboardPage from "@/components/office/pages/dashboard";
import IssuePage from "@/components/office/pages/issue";
import KioskPage from "@/components/office/pages/kiosk";
import ModerationPage from "@/components/office/pages/moderation";
import NotificationsPage from "@/components/office/pages/notifications";

export const metadata: Metadata = {
  title: "Office console",
  robots: { index: false, follow: false },
};

export default async function OfficeScreen({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string; screen?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await params;
  const { screen = [] } = resolved;
  const [first, second, ...rest] = screen;
  const pageParams = Promise.resolve({ tenant: resolved.tenant });

  if (!first) {
    return <DashboardPage params={pageParams} searchParams={searchParams} />;
  }
  if (first === "assisted" && !second) {
    return <AssistedPage params={pageParams} searchParams={searchParams} />;
  }
  if (first === "kiosk" && !second) {
    return <KioskPage params={pageParams} />;
  }
  if (first === "moderation" && !second) {
    return (
      <ModerationPage
        params={pageParams}
        searchParams={searchParams as Promise<{ saved?: string }>}
      />
    );
  }
  if (first === "notifications" && !second) {
    return (
      <NotificationsPage
        params={pageParams}
        searchParams={
          searchParams as Promise<{
            sent?: string;
            failed?: string;
            error?: string;
          }>
        }
      />
    );
  }
  if (first === "issues" && second && rest.length === 0) {
    return (
      <IssuePage
        params={Promise.resolve({ tenant: resolved.tenant, id: second })}
        searchParams={
          searchParams as Promise<{ saved?: string; error?: string }>
        }
      />
    );
  }

  notFound();
}

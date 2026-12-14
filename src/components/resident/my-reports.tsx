"use client";

import Link from "next/link";
import type { TenantConfig } from "@/lib/tenants/types";
import { useDemoData } from "./demo-store";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { IssueRow } from "./issue-card";
import { primaryButton } from "./ui";

export default function MyReports({ tenant }: { tenant: TenantConfig }) {
  const { issues, supported } = useDemoData();
  const { t } = useI18n();
  const base = `/${tenant.slug}`;

  const reported = issues.filter((issue) => issue.reportedByMe);
  const supportedIssues = issues.filter((issue) => supported.includes(issue.id));
  const areaName = (id: string) =>
    tenant.areas.find((area) => area.id === id)?.name ?? tenant.name;

  return (
    <div>
      <section className="mt-6">
        <h2 className="text-xl font-bold text-ink">{t("my.reported")}</h2>
        <div className="mt-3 space-y-3">
          {reported.map((issue) => (
            <IssueRow
              key={issue.id}
              issue={issue}
              areaName={areaName(issue.areaId)}
              href={`${base}/issues/${issue.id}`}
            />
          ))}
        </div>
        {reported.length === 0 && (
          <p className="mt-3 text-base text-muted">{t("my.empty")}</p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold text-ink">{t("my.supported")}</h2>
        <div className="mt-3 space-y-3">
          {supportedIssues.map((issue) => (
            <IssueRow
              key={issue.id}
              issue={issue}
              areaName={areaName(issue.areaId)}
              href={`${base}/issues/${issue.id}`}
            />
          ))}
        </div>
        {supportedIssues.length === 0 && (
          <p className="mt-3 text-base text-muted">{t("my.empty")}</p>
        )}
      </section>

      {reported.length === 0 && supportedIssues.length === 0 && (
        <div className="mt-8 rounded-none border-2 border-dashed border-line bg-surface p-6 text-center">
          <Icon name="file" size={40} className="mx-auto text-muted" />
          <p className="mt-3 text-lg font-semibold text-ink">
            {t("my.emptyBody")}
          </p>
          <Link href={`${base}/report`} className={primaryButton("mt-5")}>
            <Icon name="camera" size={24} />
            {t("my.reportCta")}
          </Link>
        </div>
      )}
    </div>
  );
}

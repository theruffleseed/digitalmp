"use client";

import { useMemo, useState } from "react";
import type { TenantConfig } from "@/lib/tenants/types";
import { useDemoData } from "./demo-store";
import { IssueCard } from "./issue-card";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { primaryButton } from "./ui";
import Link from "next/link";

type Sort = "needs" | "new";

export default function IssuesScreen({ tenant }: { tenant: TenantConfig }) {
  const { issues } = useDemoData();
  const { t } = useI18n();
  const [areaId, setAreaId] = useState("all");
  const [sort, setSort] = useState<Sort>("needs");
  const base = `/${tenant.slug}`;

  const visible = useMemo(() => {
    const filtered = issues.filter(
      (issue) => areaId === "all" || issue.areaId === areaId,
    );
    return [...filtered].sort((a, b) => {
      if (sort === "new") return b.createdAt.localeCompare(a.createdAt);
      const rank = (status: string) =>
        status === "collecting" ? 0 : status === "townhall_scheduled" ? 1 : 2;
      const byStatus = rank(a.status) - rank(b.status);
      if (byStatus !== 0) return byStatus;
      return a.threshold - a.supporters - (b.threshold - b.supporters);
    });
  }, [areaId, issues, sort]);

  const areaName = (id: string) =>
    tenant.areas.find((area) => area.id === id)?.name ?? tenant.name;

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">
        {t("issues.title")}
      </h1>

      <div className="mt-5 space-y-3">
        <label
          htmlFor="area-filter"
          className="block text-base font-bold text-ink"
        >
          {t("issues.nearMe")}
        </label>
        <select
          id="area-filter"
          value={areaId}
          onChange={(event) => setAreaId(event.target.value)}
          className="min-h-14 w-full rounded-none border-2 border-line bg-surface px-4 text-lg font-semibold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <option value="all">{t("issues.allP195")}</option>
          {tenant.areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSort("needs")}
            aria-pressed={sort === "needs"}
            className={`min-h-12 rounded-none border-2 px-3 text-base font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${
              sort === "needs"
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-ink"
            }`}
          >
            {t("issues.sortNeeds")}
          </button>
          <button
            type="button"
            onClick={() => setSort("new")}
            aria-pressed={sort === "new"}
            className={`min-h-12 rounded-none border-2 px-3 text-base font-bold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary ${
              sort === "new"
                ? "border-primary bg-primary text-white"
                : "border-line bg-surface text-ink"
            }`}
          >
            {t("issues.sortNew")}
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {visible.map((issue) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            areaName={areaName(issue.areaId)}
            href={`${base}/issues/${issue.id}`}
          />
        ))}
      </div>

      {visible.length === 0 && (
        <div className="mt-8 rounded-none border-2 border-dashed border-line bg-surface p-6 text-center">
          <Icon name="file" size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-xl font-bold text-ink">{t("issues.empty")}</h2>
          <p className="mt-1 text-base text-muted">{t("issues.emptyBody")}</p>
          <Link href={`${base}/report`} className={primaryButton("mt-5")}>
            <Icon name="camera" size={24} />
            {t("report.title")}
          </Link>
        </div>
      )}
    </div>
  );
}

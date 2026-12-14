"use client";

import Link from "next/link";
import type { Issue, IssueCategory } from "@/lib/demo/issues";
import { useI18n } from "./i18n";
import { Icon, type IconName } from "./icons";
import { ProgressBar } from "./ui";

const categoryIcon: Record<IssueCategory, IconName> = {
  road: "road",
  drain: "drain",
  light: "light",
  waste: "waste",
  safety: "safety",
  other: "other",
};

const categoryTone: Record<IssueCategory, string> = {
  road: "bg-[#FFF7ED] text-[#9A3412]",
  drain: "bg-[#EFF6FF] text-[#1E40AF]",
  light: "bg-[#FEFCE8] text-[#854D0E]",
  waste: "bg-[#F0FDF4] text-[#166534]",
  safety: "bg-[#FEF2F2] text-[#991B1B]",
  other: "bg-[#F3F4F6] text-[#374151]",
};

export function CategoryArt({
  category,
  className = "",
}: {
  category: IssueCategory;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center ${categoryTone[category]} ${className}`}
    >
      <Icon name={categoryIcon[category]} size={64} />
    </div>
  );
}

export function IssueCard({
  issue,
  areaName,
  href,
}: {
  issue: Issue;
  areaName: string;
  href: string;
}) {
  const { t } = useI18n();
  const remaining = Math.max(0, issue.threshold - issue.supporters);
  const statusLabel =
    issue.status === "townhall_scheduled"
      ? t("issues.thresholdMet")
      : issue.status === "answered"
        ? t("issue.statusAnswered")
        : t("issues.moreNeeded", { count: remaining });

  return (
    <Link
      href={href}
      className="block rounded-none border border-line bg-surface transition-colors hover:border-primary focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="flex gap-3 p-4">
        <CategoryArt
          category={issue.category}
          className="size-20 shrink-0 rounded-none"
        />
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-muted">{areaName}</p>
          <h3 className="mt-1 text-lg font-bold leading-snug text-ink">
            {issue.title}
          </h3>
          <p className="mt-3 text-base font-semibold text-ink">
            {Math.min(issue.supporters, issue.threshold)} {t("common.of")}{" "}
            {issue.threshold} {t("common.neighbours")}
          </p>
          <div className="mt-2">
            <ProgressBar
              value={Math.min(issue.supporters, issue.threshold)}
              max={issue.threshold}
              label={`${issue.supporters} of ${issue.threshold}`}
            />
          </div>
          <p className="mt-2 text-base font-semibold text-support">
            {issue.frozen && issue.status === "collecting" && remaining <= 0
              ? t("issues.frozen")
              : issue.status === "collecting" && remaining > 0
                ? statusLabel
                : issue.status === "answered"
                  ? t("issue.statusAnswered")
                  : t("issues.townhallCalled")}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function IssueRow({
  issue,
  areaName,
  href,
}: {
  issue: Issue;
  areaName: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-none border border-line bg-surface p-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <CategoryArt
        category={issue.category}
        className="size-16 shrink-0 rounded-none"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-bold leading-snug text-ink">{issue.title}</h3>
        <p className="mt-1 text-base text-muted">{areaName}</p>
      </div>
      <Icon name="chevronRight" size={24} className="shrink-0 text-muted" />
    </Link>
  );
}

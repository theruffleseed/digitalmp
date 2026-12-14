"use client";

import Link from "next/link";
import type { TenantConfig } from "@/lib/tenants/types";
import { useDemoData } from "./demo-store";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { Card, secondaryButton } from "./ui";

export default function HomeScreen({ tenant }: { tenant: TenantConfig }) {
  const { issues, supported } = useDemoData();
  const { t } = useI18n();
  const base = `/${tenant.slug}`;
  const supportable = issues.filter(
    (issue) => issue.status === "collecting",
  ).length;
  const townhall = issues.find(
    (issue) => issue.status === "townhall_scheduled",
  );
  const answered = issues.find((issue) => issue.status === "answered");

  const hasActivity = supported.length > 0 || issues.some((issue) => issue.reportedByMe);
  const personalTownhall = issues.find(
    (issue) =>
      issue.status === "townhall_scheduled" && supported.includes(issue.id),
  );
  const nearThreshold = issues.find(
    (issue) =>
      supported.includes(issue.id) &&
      issue.status === "collecting" &&
      issue.threshold - issue.supporters <= 5,
  );
  const personalAnswer = issues.find(
    (issue) =>
      issue.status === "answered" &&
      (supported.includes(issue.id) || issue.reportedByMe),
  );
  const forYou = [
    personalTownhall ? ("townhall" as const) : null,
    nearThreshold ? ("near" as const) : null,
    personalAnswer ? ("answer" as const) : null,
  ]
    .filter((item): item is "townhall" | "near" | "answer" => Boolean(item))
    .slice(0, 2);

  return (
    <div className="space-y-10">
      <section aria-labelledby="home-title">
        <p className="text-lg text-muted">{t("home.hello")}</p>
        <h1
          id="home-title"
          className="mt-1 font-heading text-3xl font-bold leading-tight text-ink"
        >
          {t("home.question")}
        </h1>

        <div className="mt-5 space-y-4">
          <Link
            href={`${base}/report`}
            className="flex min-h-32 w-full items-center gap-3 rounded-none bg-primary p-4 text-left text-white transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-white/15">
              <Icon name="camera" size={26} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold leading-tight">
                {t("home.reportTitle")}
              </span>
              <span className="mt-1 block text-base font-semibold text-white/90">
                {t("home.reportBody")}
              </span>
            </span>
            <Icon name="chevronRight" size={24} className="shrink-0" />
          </Link>

          <Link
            href={`${base}/issues`}
            className="flex min-h-32 w-full items-center gap-3 rounded-none border-2 border-primary bg-surface p-4 text-left text-primary transition-colors hover:bg-[#E7F1F5] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-[#E7F1F5]">
              <Icon name="hand" size={26} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-bold leading-tight">
                {t("home.supportTitle")}
              </span>
              <span className="mt-1 block text-base font-semibold text-muted">
                {supportable}{" "}
                {supportable === 1
                  ? t("home.supportBodyOne")
                  : t("home.supportBody")}
              </span>
            </span>
            <Icon name="chevronRight" size={24} className="shrink-0" />
          </Link>
        </div>
      </section>

      {hasActivity && forYou.length > 0 && (
        <section aria-labelledby="for-you-title">
          <h2
            id="for-you-title"
            className="font-heading text-2xl font-bold text-ink"
          >
            {t("home.forYou")}
          </h2>
          <div className="mt-3 space-y-3">
            {forYou.map((kind) => {
              if (kind === "townhall" && personalTownhall) {
                return (
                  <Link
                    key="townhall"
                    href={`${base}/issues/${personalTownhall.id}`}
                    className="block rounded-none border border-primary bg-[#E7F1F5] p-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <p className="text-base font-bold text-primary">
                      {t("issue.townhall")}
                    </p>
                    <p className="mt-1 text-lg font-bold text-ink">
                      {personalTownhall.title}
                    </p>
                    <p className="mt-1 text-base text-muted">
                      {personalTownhall.townhall?.date} ·{" "}
                      {personalTownhall.townhall?.time}
                    </p>
                    <p className="mt-1 text-base font-semibold text-primary">
                      {t("home.seeDetails")}
                    </p>
                  </Link>
                );
              }
              if (kind === "near" && nearThreshold) {
                return (
                  <Link
                    key="near"
                    href={`${base}/issues/${nearThreshold.id}`}
                    className="block rounded-none border border-line bg-surface p-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <p className="text-base font-bold text-support">
                      {t("home.nearThreshold", {
                        count: Math.max(
                          0,
                          nearThreshold.threshold - nearThreshold.supporters,
                        ),
                      })}
                    </p>
                    <p className="mt-1 text-lg font-bold text-ink">
                      {nearThreshold.title}
                    </p>
                    <p className="mt-1 text-base font-semibold text-primary">
                      {t("home.seeDetails")}
                    </p>
                  </Link>
                );
              }
              if (kind === "answer" && personalAnswer) {
                return (
                  <Link
                    key="answer"
                    href={`${base}/issues/${personalAnswer.id}`}
                    className="block rounded-none border border-[#BBF7D0] bg-[#F0FDF4] p-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <p className="text-base font-bold text-success">
                      {t("home.newAnswer")}
                    </p>
                    <p className="mt-1 text-lg font-bold text-ink">
                      {personalAnswer.title}
                    </p>
                    <p className="mt-1 text-base font-semibold text-primary">
                      {t("home.seeDetails")}
                    </p>
                  </Link>
                );
              }
              return null;
            })}
          </div>
        </section>
      )}

      {townhall && (
        <section aria-labelledby="townhall-title">
          <div className="flex items-end justify-between gap-3">
            <h2
              id="townhall-title"
              className="font-heading text-2xl font-bold text-ink"
            >
              {t("home.townhallNear")}
            </h2>
          </div>
          <Card className="mt-3 p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-none bg-[#E6F4F1] text-support">
                <Icon name="calendar" size={28} />
              </span>
              <div className="min-w-0">
                <p className="text-lg font-bold text-ink">{townhall.title}</p>
                <p className="mt-1 text-base font-semibold text-ink">
                  {townhall.townhall?.date}
                </p>
                <p className="text-base text-muted">
                  {townhall.townhall?.time} · {townhall.townhall?.venue}
                </p>
              </div>
            </div>
            <Link
              href={`${base}/issues/${townhall.id}`}
              className="mt-4 flex min-h-12 items-center justify-between rounded-none border border-line px-4 text-base font-bold text-primary"
            >
              {t("home.seeDetails")}
              <Icon name="chevronRight" size={22} />
            </Link>
          </Card>
        </section>
      )}

      {answered && (
        <section aria-labelledby="responses-title">
          <h2
            id="responses-title"
            className="font-heading text-2xl font-bold text-ink"
          >
            {t("home.responses")}
          </h2>
          <Card className="mt-3 p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-none bg-[#E8F5EC] text-success">
                <Icon name="check" size={28} />
              </span>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-snug text-ink">
                  {answered.title}
                </p>
                <p className="mt-1 text-base text-muted">
                  {answered.response?.publishedAt}
                </p>
                <p className="mt-1 text-base font-semibold text-success">
                  {t("issue.statusAnswered")}
                </p>
              </div>
            </div>
            <Link
              href={`${base}/issues/${answered.id}`}
              className="mt-4 flex min-h-12 items-center justify-between rounded-none border border-line px-4 text-base font-bold text-primary"
            >
              {t("common.view")}
              <Icon name="chevronRight" size={22} />
            </Link>
          </Card>
        </section>
      )}

      <section aria-labelledby="help-title">
        <Card className="p-5">
          <h2 id="help-title" className="text-lg font-bold text-ink">
            {t("home.needHelp")}
          </h2>
          <p className="mt-1 text-base text-muted">{tenant.officeHours}</p>
          <a
            href={`tel:${tenant.phone.replace(/\s/g, "")}`}
            className={secondaryButton("mt-4")}
          >
            <Icon name="phone" size={24} />
            {tenant.phone}
          </a>
        </Card>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { officeCreateKioskReportAction } from "@/lib/actions/office";
import {
  categoryOrder,
  type IssueCategory,
} from "@/lib/demo/issues";
import type { TranslationKey } from "@/lib/i18n/dictionary";
import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "@/components/resident/i18n";
import { Icon, type IconName } from "@/components/resident/icons";

const categoryIcon: Record<IssueCategory, IconName> = {
  road: "road",
  drain: "drain",
  light: "light",
  waste: "waste",
  safety: "safety",
  other: "other",
};

const categoryKey: Record<IssueCategory, TranslationKey> = {
  road: "categories.road",
  drain: "categories.drain",
  light: "categories.light",
  waste: "categories.waste",
  safety: "categories.safety",
  other: "categories.other",
};

const languageLabel: Record<string, string> = {
  en: "English",
  ms: "Melayu",
  zh: "中文",
};

type Stage = "start" | "form" | "success";

export default function KioskReport({ tenant }: { tenant: TenantConfig }) {
  const { locale, setLocale, t } = useI18n();
  const [stage, setStage] = useState<Stage>("start");
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<IssueCategory | null>(null);
  const [areaId, setAreaId] = useState(tenant.areas[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ id: string; title: string } | null>(
    null,
  );

  function reset() {
    setStage("start");
    setStep(1);
    setCategory(null);
    setAreaId(tenant.areas[0]?.id ?? "");
    setDescription("");
    setConsent(false);
    setSubmitting(false);
    setError("");
    setCreated(null);
  }

  function next() {
    setError("");
    if (step === 1 && !category) {
      setError(t("report.step1Hint"));
      return;
    }
    if (step === 3 && description.trim().length < 8) {
      setError(t("report.needOne"));
      return;
    }
    setStep((current) => Math.min(4, current + 1));
  }

  async function create() {
    if (!category || !areaId || !consent) {
      setError(t("kiosk.error"));
      return;
    }
    setSubmitting(true);
    setError("");
    const result = await officeCreateKioskReportAction(tenant.slug, {
      category,
      areaId,
      title: description.trim().slice(0, 80),
      description,
      consent,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(t("kiosk.error"));
      return;
    }
    setCreated({ id: result.issueId, title: result.title });
    setStage("success");
  }

  return (
    <div className="min-h-dvh bg-background text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-sm font-bold text-primary">{t("kiosk.title")}</p>
            <p className="text-xs text-muted">{tenant.name}</p>
          </div>
          <div className="flex items-center gap-2">
            {tenant.languages.map((language) => (
              <button
                key={language}
                type="button"
                onClick={() => setLocale(language)}
                aria-pressed={locale === language}
                className={`min-h-11 rounded-none border px-3 text-sm font-semibold ${
                  locale === language
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-surface text-ink"
                }`}
              >
                {languageLabel[language] ?? language}
              </button>
            ))}
            <Link
              href={`/office/${tenant.slug}`}
              className="min-h-11 rounded-none border border-line px-3 py-3 text-sm font-semibold text-muted"
            >
              {t("kiosk.exit")}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {stage === "start" && (
          <section className="text-center">
            <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#E7F1F5] text-primary">
              <Icon name="hand" size={44} />
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold leading-tight">
              {t("kiosk.welcome")}
            </h1>
            <p className="mt-3 text-xl text-muted">{t("kiosk.consentBody")}</p>
            <button
              type="button"
              onClick={() => setStage("form")}
              className="mt-8 flex min-h-20 w-full items-center justify-center rounded-none bg-primary px-6 text-2xl font-bold text-white"
            >
              {t("kiosk.start")}
            </button>
          </section>
        )}

        {stage === "form" && (
          <div>
            <div className="flex items-center justify-between">
              <p className="text-lg font-semibold text-muted">
                {t("kiosk.step", { step })}
              </p>
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((item) => (
                  <span
                    key={item}
                    className={`h-2.5 w-10 ${
                      item <= step ? "bg-primary" : "bg-[#D1D5DB]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {step === 1 && (
              <section className="mt-6">
                <h1 className="font-heading text-3xl font-bold">
                  {t("report.step1")}
                </h1>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {categoryOrder.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={category === item}
                      className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-none border-2 p-4 text-center ${
                        category === item
                          ? "border-primary bg-[#E7F1F5] text-primary"
                          : "border-line bg-surface text-ink"
                      }`}
                    >
                      <Icon name={categoryIcon[item]} size={40} />
                      <span className="text-xl font-bold">
                        {t(categoryKey[item])}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="mt-6">
                <h1 className="font-heading text-3xl font-bold">
                  {t("report.step2")}
                </h1>
                <p className="mt-2 text-lg text-muted">
                  {t("report.step2Hint")}
                </p>
                <div className="mt-5 space-y-3">
                  {tenant.areas.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => setAreaId(area.id)}
                      aria-pressed={areaId === area.id}
                      className={`flex min-h-20 w-full items-center justify-between rounded-none border-2 px-5 text-left text-xl font-bold ${
                        areaId === area.id
                          ? "border-primary bg-[#E7F1F5] text-primary"
                          : "border-line bg-surface text-ink"
                      }`}
                    >
                      {area.name}
                      {areaId === area.id && <Icon name="check" size={28} />}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="mt-6">
                <h1 className="font-heading text-3xl font-bold">
                  {t("report.step3")}
                </h1>
                <p className="mt-2 text-lg text-muted">
                  {t("report.step3Hint")}
                </p>
                <label
                  htmlFor="kiosk-description"
                  className="mt-5 block text-lg font-bold"
                >
                  {t("report.descriptionLabel")}
                </label>
                <textarea
                  id="kiosk-description"
                  rows={6}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={t("report.descriptionPlaceholder")}
                  className="mt-2 w-full rounded-none border-2 border-line bg-surface px-4 py-3 text-xl leading-relaxed"
                />
              </section>
            )}

            {step === 4 && (
              <section className="mt-6">
                <h1 className="font-heading text-3xl font-bold">
                  {t("kiosk.consentTitle")}
                </h1>
                <div className="mt-4 rounded-none border border-line bg-surface p-5">
                  <p className="text-lg font-bold">
                    {category ? t(categoryKey[category]) : ""} ·{" "}
                    {tenant.areas.find((area) => area.id === areaId)?.name}
                  </p>
                  <p className="mt-2 text-lg leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
                <label className="mt-5 flex items-start gap-3 rounded-none border-2 border-line bg-surface p-4 text-lg leading-relaxed">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-6 shrink-0"
                  />
                  <span>{t("kiosk.consentBody")}</span>
                </label>
              </section>
            )}

            {error && (
              <p role="alert" className="mt-4 text-lg font-semibold text-danger">
                {error}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep((current) => Math.max(1, current - 1))}
                  className="flex min-h-16 min-w-32 items-center justify-center gap-2 rounded-none border-2 border-line bg-surface px-4 text-xl font-bold"
                >
                  <Icon name="arrowLeft" size={24} />
                  {t("common.back")}
                </button>
              )}
              {step < 4 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex min-h-16 flex-1 items-center justify-center rounded-none bg-primary px-4 text-xl font-bold text-white"
                >
                  {t("common.next")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={create}
                  disabled={submitting || !consent}
                  className="flex min-h-16 flex-1 items-center justify-center rounded-none bg-primary px-4 text-xl font-bold text-white disabled:opacity-50"
                >
                  {submitting ? t("common.loading") : t("kiosk.create")}
                </button>
              )}
            </div>
          </div>
        )}

        {stage === "success" && created && (
          <section className="text-center">
            <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-success text-white">
              <Icon name="check" size={44} />
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold">
              {t("kiosk.successTitle")}
            </h1>
            <p className="mt-3 text-xl leading-relaxed text-muted">
              {t("kiosk.successBody")}
            </p>
            <div className="mt-6 rounded-none border-2 border-primary bg-[#E7F1F5] p-5">
              <p className="text-base font-bold text-primary">
                {t("kiosk.reference")}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-wide">
                {created.id.slice(-8).toUpperCase()}
              </p>
              <p className="mt-2 text-lg font-semibold">{created.title}</p>
            </div>
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={reset}
                className="flex min-h-16 w-full items-center justify-center rounded-none bg-primary px-4 text-xl font-bold text-white"
              >
                {t("kiosk.nextResident")}
              </button>
              <Link
                href={`/office/${tenant.slug}`}
                className="flex min-h-14 w-full items-center justify-center rounded-none border border-line bg-surface px-4 text-lg font-semibold text-ink"
              >
                {t("kiosk.exit")}
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

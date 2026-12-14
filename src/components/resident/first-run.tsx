"use client";

import { useState, type ReactNode } from "react";
import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { usePreferences } from "./preferences";
import { useTextSize } from "./text-size";

const languageLabel: Record<string, string> = {
  en: "English",
  ms: "Bahasa Melayu",
  zh: "中文",
};

export default function FirstRunGate({
  tenant,
  children,
}: {
  tenant: TenantConfig;
  children: ReactNode;
}) {
  const { locale, setLocale, t } = useI18n();
  const { size, setSize } = useTextSize();
  const { ready, onboarded, areaId, completeOnboarding } = usePreferences();
  const [step, setStep] = useState(1);
  const [selectedArea, setSelectedArea] = useState(areaId);

  if (!ready) {
    return <div className="min-h-dvh bg-background" />;
  }
  if (onboarded) return <>{children}</>;

  const next = () => setStep((current) => Math.min(3, current + 1));
  const back = () => setStep((current) => Math.max(1, current - 1));

  return (
    <div className="min-h-dvh bg-background text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-6">
        <div className="flex items-center justify-between">
          <p className="text-base font-semibold text-muted">
            {t("setup.step", { step })}
          </p>
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3].map((item) => (
              <span
                key={item}
                className={`h-2 w-8 ${
                  item <= step ? "bg-primary" : "bg-[#D1D5DB]"
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <section className="mt-8">
            <h1 className="font-heading text-3xl font-bold leading-tight">
              {t("setup.languageTitle")}
            </h1>
            <div className="mt-6 space-y-3">
              {tenant.languages.map((language) => (
                <button
                  key={language}
                  type="button"
                  onClick={() => setLocale(language)}
                  aria-pressed={locale === language}
                  className={`flex min-h-16 w-full items-center justify-between rounded-none border-2 px-5 text-xl font-bold ${
                    locale === language
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-surface text-ink"
                  }`}
                >
                  {languageLabel[language] ?? language}
                  {locale === language && <Icon name="check" size={26} />}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="mt-8">
            <h1 className="font-heading text-3xl font-bold leading-tight">
              {t("setup.areaTitle")}
            </h1>
            <p className="mt-2 text-lg text-muted">{t("setup.areaHint")}</p>
            <div className="mt-6 space-y-3">
              {tenant.areas.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setSelectedArea(area.id)}
                  aria-pressed={selectedArea === area.id}
                  className={`flex min-h-16 w-full items-center justify-between rounded-none border-2 px-5 text-left text-lg font-bold ${
                    selectedArea === area.id
                      ? "border-primary bg-[#E7F1F5] text-primary"
                      : "border-line bg-surface text-ink"
                  }`}
                >
                  {area.name}
                  {selectedArea === area.id && <Icon name="check" size={26} />}
                </button>
              ))}
            </div>
            <a
              href={`tel:${tenant.phone.replace(/\s/g, "")}`}
              className="mt-5 inline-flex min-h-12 items-center text-base font-semibold text-primary underline underline-offset-4"
            >
              {t("setup.callHelp", { phone: tenant.phone })}
            </a>
          </section>
        )}

        {step === 3 && (
          <section className="mt-8">
            <h1 className="font-heading text-3xl font-bold leading-tight">
              {t("setup.textTitle")}
            </h1>
            <div className="mt-6 space-y-3">
              {[
                { value: 0 as const, label: t("setup.normal"), px: 18 },
                { value: 1 as const, label: t("setup.big"), px: 22 },
                { value: 2 as const, label: t("setup.biggest"), px: 26 },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSize(option.value)}
                  aria-pressed={size === option.value}
                  className={`w-full rounded-none border-2 p-5 text-left ${
                    size === option.value
                      ? "border-primary bg-[#E7F1F5]"
                      : "border-line bg-surface"
                  }`}
                >
                  <span className="text-base font-bold text-ink">
                    {option.label}
                  </span>
                  <span
                    className="mt-2 block font-sans leading-tight text-ink"
                    style={{ fontSize: `${option.px}px` }}
                  >
                    {t("setup.sample")}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <div className="mt-auto flex gap-3 pt-6">
          {step > 1 && (
            <button
              type="button"
              onClick={back}
              className="flex min-h-14 min-w-28 items-center justify-center gap-2 rounded-none border-2 border-line bg-surface px-4 text-lg font-bold text-ink"
            >
              <Icon name="arrowLeft" size={22} />
              {t("setup.back")}
            </button>
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={next}
              className="flex min-h-14 flex-1 items-center justify-center rounded-none bg-primary px-4 text-lg font-bold text-white"
            >
              {t("setup.next")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => completeOnboarding(selectedArea)}
              className="flex min-h-14 flex-1 items-center justify-center rounded-none bg-primary px-4 text-lg font-bold text-white"
            >
              {t("setup.start")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

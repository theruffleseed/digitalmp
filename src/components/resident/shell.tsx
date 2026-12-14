"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import type { Issue } from "@/lib/demo/issues";
import type { TenantConfig } from "@/lib/tenants/types";
import { DemoDataProvider } from "./demo-store";
import FirstRunGate from "./first-run";
import { I18nProvider, useI18n } from "./i18n";
import { Icon } from "./icons";
import { PreferencesProvider } from "./preferences";
import { TextSizeProvider, useTextSize } from "./text-size";

export default function TenantShell({
  tenant,
  initialIssues,
  initialSupported,
  signedIn,
  children,
}: {
  tenant: TenantConfig;
  initialIssues: Issue[];
  initialSupported: string[];
  signedIn: boolean;
  children: ReactNode;
}) {
  return (
    <I18nProvider tenantSlug={tenant.slug} defaultLocale={tenant.defaultLocale}>
      <TextSizeProvider>
        <PreferencesProvider
          tenantSlug={tenant.slug}
          areaIds={tenant.areas.map((area) => area.id)}
        >
          <DemoDataProvider
            tenant={tenant}
            initialIssues={initialIssues}
            initialSupported={initialSupported}
            signedIn={signedIn}
          >
            <FirstRunGate tenant={tenant}>
              <Chrome tenant={tenant}>{children}</Chrome>
            </FirstRunGate>
          </DemoDataProvider>
        </PreferencesProvider>
      </TextSizeProvider>
    </I18nProvider>
  );
}

const languageLabel: Record<string, string> = {
  en: "English",
  ms: "Melayu",
  zh: "中文",
};

function Chrome({
  tenant,
  children,
}: {
  tenant: TenantConfig;
  children: ReactNode;
}) {
  const { locale, setLocale, t } = useI18n();
  const { cycle, label } = useTextSize();
  const pathname = usePathname();
  const base = `/${tenant.slug}`;
  const languageMenu = useRef<HTMLDetailsElement>(null);

  const homeActive =
    pathname === base ||
    pathname.startsWith(`${base}/report`) ||
    pathname.startsWith(`${base}/issues`);

  function chooseLanguage(next: (typeof tenant.languages)[number]) {
    setLocale(next);
    if (languageMenu.current) languageMenu.current.open = false;
  }

  return (
    <div className="min-h-dvh bg-background text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-2xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={base}
              className="rounded-none text-lg font-bold tracking-tight text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Digital Constituency
            </Link>
            {tenant.demo && (
              <span className="shrink-0 bg-[#FEF3C7] px-2.5 py-1 font-mono text-base font-semibold text-[#92400E]">
                {t("header.demo")}
              </span>
            )}
          </div>

          <p className="mt-2 font-mono text-[0.9rem] font-semibold uppercase leading-tight tracking-wide text-muted">
            {tenant.name}
          </p>

          <div className="mt-2 flex items-center justify-between gap-2">
            <details ref={languageMenu} className="relative shrink-0">
              <summary
                aria-label={t("header.language")}
                className="flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-none border border-line px-3 text-base font-semibold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden"
              >
                {languageLabel[locale] ?? locale}
                <span aria-hidden="true" className="text-muted">
                  ▾
                </span>
              </summary>
              <div className="absolute left-0 top-full z-50 mt-2 w-48 rounded-none border border-line bg-surface p-2 shadow-lg">
                {tenant.languages.map((language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() => chooseLanguage(language)}
                    aria-pressed={locale === language}
                    className={`flex min-h-12 w-full items-center rounded-none px-3 text-left text-base font-semibold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-primary ${
                      locale === language
                        ? "bg-primary text-white"
                        : "text-ink hover:bg-[#E7F1F5]"
                    }`}
                  >
                    {languageLabel[language] ?? language}
                  </button>
                ))}
              </div>
            </details>

            <button
              type="button"
              onClick={cycle}
              aria-label={`${t("header.textSize")}: ${label}`}
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-none border border-line px-3 text-base font-bold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {label}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl break-words px-4 pb-36 pt-5">
        {children}
      </main>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid w-full max-w-2xl grid-cols-3">
          <NavItem
            href={base}
            icon="home"
            label={t("nav.home")}
            active={homeActive}
          />
          <NavItem
            href={`${base}/my`}
            icon="file"
            label={t("nav.reports")}
            active={pathname.startsWith(`${base}/my`)}
          />
          <NavItem
            href={`${base}/help`}
            icon="help"
            label={t("nav.help")}
            active={pathname.startsWith(`${base}/help`)}
          />
        </div>
      </nav>
    </div>
  );
}

function NavItem({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: "home" | "file" | "help";
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1 px-2 py-2 text-[clamp(18px,0.9rem,22px)] leading-tight transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-primary ${
        active ? "font-bold text-primary" : "font-semibold text-muted hover:text-ink"
      }`}
    >
      <Icon name={icon} size={26} />
      <span className="whitespace-nowrap text-center">{label}</span>
      {active && <span className="h-1 w-8 bg-primary" />}
    </Link>
  );
}

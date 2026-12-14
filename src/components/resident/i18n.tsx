"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  translate,
  type TranslationKey,
} from "@/lib/i18n/dictionary";
import { isLocale, type Locale } from "@/lib/tenants/types";

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  tenantSlug,
  defaultLocale,
  children,
}: {
  tenantSlug: string;
  defaultLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const storageKey = `dc.locale.${tenantSlug}`;

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    // Hydration-safe preference restore: the server cannot read localStorage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isLocale(saved)) setLocaleState(saved);
  }, [storageKey]);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem(storageKey, locale);
  }, [locale, storageKey]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      t: (key, values) => translate(locale, key, values),
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}

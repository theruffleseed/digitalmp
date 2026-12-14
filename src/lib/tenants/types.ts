export const locales = ["en", "ms", "zh"] as const;

export type Locale = (typeof locales)[number];

export type TenantLevel = "parliament" | "dun";

export type Area = {
  id: string;
  name: string;
  shortName: string;
};

export type TenantConfig = {
  slug: string;
  name: string;
  officeName: string;
  level: TenantLevel;
  areaLabel: string;
  areas: Area[];
  defaultLocale: Locale;
  languages: Locale[];
  townhallThreshold: number;
  escalationThreshold: number;
  escalationDays: number;
  responseWorkingDays: number;
  phone: string;
  whatsapp: string;
  address: string;
  officeHours: string;
  demo: boolean;
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "ms" || value === "zh";
}

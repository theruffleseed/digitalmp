import { prisma } from "@/lib/db";
import { isLocale, type Locale, type TenantConfig } from "@/lib/tenants/types";

export async function listPublicTenants() {
  return prisma.tenant.findMany({
    include: {
      areas: { orderBy: { code: "asc" } },
      _count: { select: { issues: true, responses: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getTenantRecord(slug: string) {
  return prisma.tenant.findUnique({
    where: { slug: slug.toLowerCase() },
    include: {
      areas: { orderBy: { code: "asc" } },
    },
  });
}

export async function getTenantConfig(slug: string) {
  const record = await getTenantRecord(slug);
  return record ? toTenantConfig(record) : null;
}

export function toTenantConfig(
  record: NonNullable<Awaited<ReturnType<typeof getTenantRecord>>>,
): TenantConfig {
  const languages = record.languages
    .filter((language): language is Locale => isLocale(language))
    .filter((language, index, all) => all.indexOf(language) === index);

  const defaultLocale = isLocale(record.defaultLocale)
    ? record.defaultLocale
    : "en";

  return {
    slug: record.slug,
    name: record.name,
    officeName: record.officeName,
    level: record.level === "PARLIAMENT" ? "parliament" : "dun",
    areaLabel: record.areaLabel,
    areas: record.areas.map((area) => ({
      id: area.code,
      name: area.name,
      shortName: area.shortName,
    })),
    defaultLocale,
    languages: languages.length > 0 ? languages : [defaultLocale],
    townhallThreshold: record.townhallThreshold,
    escalationThreshold: record.escalationThreshold,
    escalationDays: record.escalationDays,
    responseWorkingDays: record.responseWorkingDays,
    phone: record.phone ?? "",
    whatsapp: record.whatsapp ?? "",
    address: record.address ?? "",
    officeHours: record.officeHours ?? "",
    demo: record.demo,
  };
}

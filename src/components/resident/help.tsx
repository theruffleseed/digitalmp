"use client";

import Link from "next/link";
import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { Card, secondaryButton } from "./ui";

export default function HelpScreen({ tenant }: { tenant: TenantConfig }) {
  const { t } = useI18n();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    tenant.address,
  )}`;

  return (
    <div className="space-y-5">
      <h1 className="font-heading text-3xl font-bold text-ink">
        {t("help.title")}
      </h1>

      <Card className="p-5">
        <h2 className="text-xl font-bold text-ink">{t("help.call")}</h2>
        <p className="mt-1 text-base text-muted">{tenant.officeHours}</p>
        <a
          href={`tel:${tenant.phone.replace(/\s/g, "")}`}
          className={secondaryButton("mt-4")}
        >
          <Icon name="phone" size={24} />
          {tenant.phone}
        </a>
      </Card>

      <Card className="p-5">
        <h2 className="text-xl font-bold text-ink">{t("help.whatsapp")}</h2>
        <p className="mt-1 text-base text-muted">{t("help.whatsappBody")}</p>
        <a
          href={`https://wa.me/${tenant.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className={secondaryButton("mt-4")}
        >
          <Icon name="users" size={24} />
          {t("help.whatsapp")}
        </a>
      </Card>

      <Card className="p-5">
        <h2 className="text-xl font-bold text-ink">{t("help.centre")}</h2>
        <p className="mt-1 text-base text-muted">{tenant.address}</p>
        <p className="mt-1 text-base text-muted">{t("help.centreBody")}</p>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className={secondaryButton("mt-4")}
        >
          <Icon name="map" size={24} />
          {t("common.view")}
        </a>
      </Card>

      <Card className="border-[#FDE68A] bg-[#FFFBEB] p-5">
        <h2 className="text-xl font-bold text-ink">{t("help.scam")}</h2>
        <p className="mt-2 text-lg leading-relaxed text-ink">
          {t("help.scamBody")}
        </p>
      </Card>

      <Card className="p-5">
        <h2 className="text-xl font-bold text-ink">{t("help.about")}</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          {tenant.officeName}
        </p>
        <Link
          href={`/${tenant.slug}/about`}
          className={secondaryButton("mt-4")}
        >
          <Icon name="info" size={24} />
          {t("help.about")}
        </Link>
      </Card>
    </div>
  );
}

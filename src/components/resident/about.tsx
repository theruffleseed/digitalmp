"use client";

import type { TenantConfig } from "@/lib/tenants/types";
import { useI18n } from "./i18n";
import { Icon } from "./icons";
import { Card } from "./ui";

export default function AboutScreen({ tenant }: { tenant: TenantConfig }) {
  const { t } = useI18n();

  return (
    <div className="space-y-4">
      <h1 className="font-heading text-3xl font-extrabold text-ink">
        {t("help.about")}
      </h1>

      <Card className="p-5">
        <p className="text-lg leading-relaxed text-ink">
          {t("help.aboutBody")}
        </p>
      </Card>

      <Card className="border-[#FDE68A] bg-[#FFFBEB] p-5">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-ink">
          <Icon name="info" size={24} />
          {t("help.scam")}
        </h2>
        <p className="mt-2 text-lg leading-relaxed text-ink">
          {t("help.scamBody")}
        </p>
      </Card>

      <Card className="p-5">
        <p className="font-mono text-sm font-semibold text-muted">
          {tenant.officeName}
        </p>
      </Card>
    </div>
  );
}

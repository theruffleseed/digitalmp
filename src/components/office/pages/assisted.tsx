import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import OfficeHeader from "@/components/office/office-header";
import { Icon } from "@/components/resident/icons";
import { officeCreateAssistedReportAction } from "@/lib/actions/office";
import { getOfficeActor } from "@/lib/server/office-auth";
import { getTenantRecord, toTenantConfig } from "@/lib/server/tenant";

export const metadata: Metadata = {
  title: "Assisted report",
  robots: { index: false, follow: false },
};

const categories = [
  ["road", "Road / pothole"],
  ["drain", "Drain / flooding"],
  ["light", "Street light"],
  ["waste", "Rubbish"],
  ["safety", "Safety"],
  ["other", "Other"],
] as const;

export default async function AssistedReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ tenant: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { tenant: slug } = await params;
  const { error } = await searchParams;
  const record = await getTenantRecord(slug);
  if (!record) notFound();
  const tenant = toTenantConfig(record);

  const actor = await getOfficeActor(slug);
  if (!actor) redirect(`/office/${slug}`);

  return (
    <div className="min-h-dvh bg-[#F2F3F4] text-ink">
      <OfficeHeader
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        officeName={tenant.officeName}
        actorEmail={actor.email}
        actorRole={actor.role}
      />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <Link
          href={`/office/${tenant.slug}`}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary"
        >
          <Icon name="arrowLeft" size={18} />
          Back to queue
        </Link>

        <section>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">
            Service centre
          </p>
          <h1 className="font-heading text-2xl font-bold">Assisted report</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Use this when a resident comes to the service centre and asks for
            help. The resident does not need a phone or an account. The issue is
            labelled “Submitted with help from the service centre”.
          </p>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-none border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-danger"
          >
            Could not create the report: {error}. Check the resident’s consent and
            the required fields.
          </p>
        )}

        <form
          action={officeCreateAssistedReportAction.bind(null, tenant.slug)}
          className="grid gap-4 rounded-none border border-line bg-surface p-5 sm:grid-cols-2"
        >
          <label className="block text-sm font-semibold">
            Category
            <select
              name="category"
              className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
            >
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Area
            <select
              name="areaId"
              required
              className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
            >
              {tenant.areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            One-line title
            <input
              name="title"
              required
              placeholder="For example, blocked drain behind the shop row"
              className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            What the resident told you
            <textarea
              name="description"
              rows={5}
              required
              className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
            />
          </label>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
            <input
              type="checkbox"
              name="consent"
              required
              className="mt-1 size-4 shrink-0"
            />
            <span>
              The resident has agreed that the service centre may submit this
              report on their behalf. I have not recorded their IC number.
            </span>
          </label>
          <button
            type="submit"
            className="flex min-h-12 items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white sm:col-span-2"
          >
            Create assisted report
          </button>
        </form>
      </main>
    </div>
  );
}

import Link from "next/link";
import { officeSignOutAction } from "@/lib/actions/office";
import { Icon } from "@/components/resident/icons";

export default function OfficeHeader({
  tenantSlug,
  tenantName,
  officeName,
  actorEmail,
  actorRole,
}: {
  tenantSlug: string;
  tenantName: string;
  officeName: string;
  actorEmail?: string;
  actorRole?: string;
}) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">
            <Icon name="building" size={16} />
            Office console
          </p>
          <h1 className="font-heading text-xl font-bold leading-tight text-ink">
            {tenantName}
          </h1>
          <p className="text-xs text-muted">{officeName}</p>
          {actorEmail && (
            <p className="mt-0.5 text-[11px] text-muted">
              Signed in: {actorEmail} · {actorRole}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/${tenantSlug}`}
            className="flex min-h-10 items-center gap-2 rounded-none border border-line px-3 text-sm font-semibold text-ink hover:bg-[#f0f7f9]"
          >
            <Icon name="home" size={18} />
            Resident view
          </Link>
          <form action={officeSignOutAction.bind(null, tenantSlug)}>
            <button
              type="submit"
              className="flex min-h-10 items-center rounded-none border border-line px-3 text-sm font-semibold text-muted hover:bg-[#f0f7f9]"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

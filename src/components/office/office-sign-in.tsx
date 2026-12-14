import Link from "next/link";
import { officeSignInAction } from "@/lib/actions/office";
import { Icon } from "@/components/resident/icons";

export default function OfficeSignIn({
  tenantSlug,
  tenantName,
  officeName,
  error,
  realAuth,
}: {
  tenantSlug: string;
  tenantName: string;
  officeName: string;
  error?: boolean;
  realAuth?: boolean;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#F2F3F4] px-4 py-10 text-ink">
      <section className="w-full max-w-md rounded-none border border-line bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-primary">
          <Icon name="building" size={20} />
          Office console
        </div>
        <h1 className="mt-3 font-heading text-3xl font-bold leading-tight">
          {tenantName}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          Sign in to manage the issue queue, schedule townhalls, and publish
          verified responses for {officeName}.
        </p>
        {realAuth ? (
          <div className="mt-5">
            <p className="text-sm leading-relaxed text-muted">
              Sign in with the office account provided by the platform owner.
              Access is limited to verified office users for this tenant. If you
              are already signed in, your account may not be registered for this
              office yet.
            </p>
            <Link
              href={`/auth/sign-in?next=${encodeURIComponent(`/office/${tenantSlug}`)}`}
              className="mt-4 flex min-h-12 w-full items-center justify-center rounded-none bg-primary px-4 text-base font-bold text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Sign in with office account
            </Link>
          </div>
        ) : (
          <form
            action={officeSignInAction.bind(null, tenantSlug)}
            className="mt-5"
          >
            <label
              htmlFor="office-code"
              className="block text-sm font-bold text-ink"
            >
              Office access code
            </label>
            <input
              id="office-code"
              name="code"
              type="password"
              autoComplete="current-password"
              required
              className="mt-2 min-h-12 w-full rounded-none border-2 border-line bg-surface px-4 text-base font-semibold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            {error && (
              <p role="alert" className="mt-2 text-sm font-semibold text-danger">
                That access code is not correct.
              </p>
            )}
            <button
              type="submit"
              className="mt-4 flex min-h-12 w-full items-center justify-center rounded-none bg-primary px-4 text-base font-bold text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Open office console
            </button>
          </form>
        )}
        <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
          {realAuth
            ? "Access is limited to registered office users and audited actions."
            : "Demo access only. Production requires office authentication and an audit trail. Do not use real resident data in this showcase."}
        </p>
      </section>
    </main>
  );
}

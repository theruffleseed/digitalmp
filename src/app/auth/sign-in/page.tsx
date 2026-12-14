import SignInForm from "@/components/auth/sign-in-form";

export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const redirectTo =
    next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F2F3F4] px-5 py-12 text-[#2B2F33]">
      <section className="w-full max-w-md border border-neutral-300 bg-white p-7 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
          Digital Constituency · private preview
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Use an account provided by the platform owner. Office access is limited
          to registered office users for each tenant.
        </p>
        <SignInForm redirectTo={redirectTo} />
        <p className="mt-6 border-t border-neutral-200 pt-4 text-xs leading-5 text-neutral-500">
          This showcase uses synthetic examples only. It is not an official
          government service.
        </p>
      </section>
    </main>
  );
}

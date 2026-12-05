import SignInForm from "@/components/auth/sign-in-form";

export const metadata = { title: "Reviewer sign-in" };

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-5 py-12 text-[#171717]">
      <section className="w-full max-w-md border border-neutral-300 bg-white p-7 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Digital Constituency · private preview</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Reviewer sign-in</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Use an account provided for this private showcase. Public registration is closed.
        </p>
        <SignInForm />
        <p className="mt-6 border-t border-neutral-200 pt-4 text-xs leading-5 text-neutral-500">
          This showcase uses synthetic examples only. It is not an official government service.
        </p>
      </section>
    </main>
  );
}

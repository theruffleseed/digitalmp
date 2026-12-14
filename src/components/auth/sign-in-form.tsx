"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignInForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    try {
      const { createAuthClient } = await import("@neon/auth/next");
      const authClient = createAuthClient();
      await authClient.signIn.email({
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      });
      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError("Sign-in failed. Check your details or contact the preview owner.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-7 space-y-4" onSubmit={submit}>
      <label className="block text-sm font-medium" htmlFor="email">
        Email address
        <input
          autoComplete="username"
          className="mt-2 min-h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-200"
          id="email"
          name="email"
          required
          type="email"
        />
      </label>
      <label className="block text-sm font-medium" htmlFor="password">
        Password
        <input
          autoComplete="current-password"
          className="mt-2 min-h-11 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-200"
          id="password"
          name="password"
          required
          type="password"
        />
      </label>
      {error ? <p aria-live="polite" className="text-sm text-red-700">{error}</p> : null}
      <button
        className="min-h-11 w-full bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 disabled:cursor-wait disabled:opacity-60"
        disabled={submitting}
        type="submit"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

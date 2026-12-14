"use client";

import { useState, type FormEvent } from "react";
import { submitTenantApplicationAction } from "@/lib/actions/adoption";

export default function AdoptForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);

    const result = await submitTenantApplicationAction({
      officeName: String(form.get("officeName") ?? ""),
      contactName: String(form.get("contactName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      area: String(form.get("area") ?? ""),
      level: form.get("level") === "DUN" ? "DUN" : "PARLIAMENT",
      party: String(form.get("party") ?? ""),
      message: String(form.get("message") ?? ""),
    });

    setSubmitting(false);
    if (!result.ok) {
      setError(
        result.error === "INVALID_EMAIL"
          ? "Enter a valid email address."
          : result.error === "INVALID_PHONE"
            ? "Enter a valid phone number."
            : "Please complete the required fields.",
      );
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-none border border-[#BBF7D0] bg-[#F0FDF4] p-6 text-center">
        <h2 className="font-heading text-2xl font-bold text-ink">
          Application received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The platform steward will review the application. Provisioning happens
          manually after boundary and office verification. We will contact the
          email or phone number provided.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-none border border-line bg-surface p-5 sm:grid-cols-2"
    >
      <label className="block text-sm font-semibold">
        Office name
        <input
          name="officeName"
          required
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold">
        Contact name
        <input
          name="contactName"
          required
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold">
        Email
        <input
          name="email"
          type="email"
          required
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold">
        Phone
        <input
          name="phone"
          type="tel"
          required
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold">
        Area or constituency
        <input
          name="area"
          required
          placeholder="For example, P195 Bandar Kuching"
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold">
        Level
        <select
          name="level"
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        >
          <option value="PARLIAMENT">Parliament</option>
          <option value="DUN">DUN</option>
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Party (optional)
        <input
          name="party"
          className="mt-1 min-h-11 w-full rounded-none border border-line px-3 text-sm"
        />
      </label>
      <label className="block text-sm font-semibold sm:col-span-2">
        Why do you want to adopt it?
        <textarea
          name="message"
          rows={3}
          className="mt-1 w-full rounded-none border border-line px-3 py-2 text-sm"
        />
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-muted sm:col-span-2">
        <input type="checkbox" required className="mt-1 size-4 shrink-0" />
        <span>
          The office will not use party branding, paid promotion, voter
          targeting, or campaign content.
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger sm:col-span-2">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-12 items-center justify-center rounded-none bg-primary px-4 text-sm font-bold text-white disabled:opacity-60 sm:col-span-2"
      >
        {submitting ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}

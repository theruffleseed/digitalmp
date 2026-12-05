import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "Sources and transparency — Bandar Kuching | Digital Constituency",
  description: "Sources, synthetic activity and participation safeguards for the Digital Constituency private showcase.",
};

const sourceRecords = [
  { subject: "P195 and DUN boundary outlines", source: "OpenDOSM electoral geodata", href: "https://github.com/dosm-malaysia/data-open/tree/main/datasets/geodata", note: "The map is a visual reference and is not survey scale." },
  { subject: "P195 state-seat grouping", source: "SPR Sarawak parliamentary and DUN list", href: "https://www.spr.gov.my/wp-content/uploads/2026/11/LAMPIRAN-D_SENARAI-PARLIMEN-DUN-SARAWAK.pdf", note: "Lists N.09 Padungan, N.10 Pending and N.11 Batu Lintang under P.195 Bandar Kuching." },
  { subject: "Member of Parliament", source: "Parliament of Malaysia member profile", href: "https://www.parlimen.gov.my/portal/profile-ahli.html?id=4234&lang=en&uweb=dr", note: "Public profile for Dr Kelvin Yii, MP for Bandar Kuching." },
];

const syntheticRecords = [
  { label: "Agenda topics and support counts", note: "Synthetic examples created for this private showcase; they are not reports from voters." },
  { label: "Townhall date and discussion points", note: "Illustrative scenario only; no real or scheduled meeting is represented." },
  { label: "Vote options and any choice made", note: "A non-binding demo with no eligibility check, secure ballot, tally or official decision." },
  { label: "Mandate milestones and status", note: "A sample timeline; it contains no commitment or response from the MP, office or public agency." },
];

export default function TransparencyPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="transparency" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500"><Link className="underline decoration-neutral-300 underline-offset-4" href="/">Overview</Link><span aria-hidden="true">/</span><span className="font-semibold text-neutral-800">Sources and transparency</span></div>

        <section aria-labelledby="transparency-title" className="border-b border-neutral-300 pb-9">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Sources · methods · limits</p>
          <h1 id="transparency-title" className="max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Know what is sourced, what is simulated, and what is missing.</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-neutral-600 sm:text-lg">This page separates public constituency facts from the synthetic activity used to demonstrate Digital Constituency. The current app is a private local showcase, not an official government service.</p>
        </section>

        <div className="my-6 border border-neutral-400 bg-white px-4 py-4 sm:px-5">
          <p className="font-semibold">No real participation data is collected</p>
          <p className="mt-1 text-sm leading-6 text-neutral-600">Demo forms, map pins, support toggles and vote choices stay in your browser page memory. They are not sent to a server or saved. Refreshing or leaving the page clears them.</p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <section aria-labelledby="sources-title">
            <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Public information</p><h2 id="sources-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Source records</h2><p className="mt-2 text-sm leading-6 text-neutral-600">These sources support only the factual labels shown in the showcase.</p></div>
            <div className="space-y-3">{sourceRecords.map((record) => <article key={record.subject} className="border border-neutral-300 bg-white p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500">{record.subject}</p><h3 className="mt-2 text-base font-semibold">{record.source}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{record.note}</p><a href={record.href} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">Open source <span aria-hidden="true">↗</span></a></article>)}</div>
          </section>

          <aside className="space-y-6">
            <section aria-labelledby="limits-title" className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Showcase limits</p>
              <h2 id="limits-title" className="mt-2 text-xl font-semibold tracking-tight">What this demo does not establish</h2>
              <ul className="mt-4 space-y-3 text-sm leading-5 text-neutral-600"><li className="border-t border-neutral-200 pt-3">No constituency eligibility or voter identity is checked.</li><li className="border-t border-neutral-200 pt-3">No secure or secret ballot is implemented.</li><li className="border-t border-neutral-200 pt-3">No issue reaches or receives a response from an elected office.</li><li className="border-t border-neutral-200 pt-3">No simulated count represents public opinion.</li></ul>
            </section>
            <section aria-labelledby="status-title" className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Preview status</p>
              <h2 id="status-title" className="mt-2 text-xl font-semibold tracking-tight">Private and synthetic</h2>
              <dl className="mt-4 divide-y divide-neutral-200"><div className="flex justify-between gap-3 py-3"><dt className="text-sm text-neutral-500">Access</dt><dd className="text-sm font-medium">Local preview</dd></div><div className="flex justify-between gap-3 py-3"><dt className="text-sm text-neutral-500">Activity</dt><dd className="text-sm font-medium">Synthetic only</dd></div><div className="flex justify-between gap-3 py-3"><dt className="text-sm text-neutral-500">Official endorsement</dt><dd className="text-sm font-medium">None</dd></div></dl>
            </section>
          </aside>
        </div>

        <section aria-labelledby="synthetic-title" className="mt-12 border-t border-neutral-300 pt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Clearly labelled example content</p><h2 id="synthetic-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">The activity below is made for the demo</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{syntheticRecords.map((record) => <article key={record.label} className="border border-neutral-300 bg-white p-5"><h3 className="text-sm font-semibold">{record.label}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{record.note}</p></article>)}</div>
        </section>

        <p className="mt-10 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500">Independent · Non-partisan · Public facts source-labelled · Demo activity synthetic · Not an official government service</p>
      </div>
    </main>
  );
}
